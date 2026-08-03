# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

- `npm start` / `ng serve` — dev server at http://localhost:4200 (development build, hydration enabled).
- `ng build` — production build to `dist/`. `outputMode: "server"` is set in `angular.json`, so a build produces both a `browser/` bundle and an SSR `server/` bundle.
- `npm run watch` — incremental development build.
- `npm test` / `ng test` — runs the Angular `@angular/build:unit-test` builder backed by **Vitest** (`jsdom`). There is no Karma/Jasmine config. To run a single spec, pass it through the underlying runner, e.g. `npx vitest run src/app/app.spec.ts`.
- `npm run serve:ssr:EventSphere` — runs the built SSR server (`node dist/EventSphere/server/server.mjs`), listening on `PORT` or 4000. Required to exercise the `/api/*` Express routes (see Architecture); `ng serve` alone will not serve them.

## Architecture

This is an Angular 21 SSR application that proxies the public Harry Potter API (`hp-api.onrender.com`) through its own Express server, so the client always calls same-origin `/api/*` endpoints.

### SSR + Express layer (`src/server.ts`)
The same Node process serves the rendered Angular app **and** custom REST endpoints:
- `GET /api/characters` — fetches and forwards the full character list.
- `GET /api/getcharacterbyid/:id` — forwards to `/api/character/:id` on the upstream API.

Angular requests for the same paths from `CharactersService` resolve here. When developing the data layer, keep the client URL (`/api/...`) and the Express route in sync — neither side knows about the upstream URL except `server.ts`.

The Angular app itself is mounted under `app.use((req, res, next) => angularApp.handle(req)...)` at the end of `server.ts`, after the API routes and the static `browser/` directory. `app.routes.server.ts` declares `RenderMode.Prerender` for `**`, so any new route is prerendered by default during build — routes that depend on per-request data (e.g. authenticated pages) need their render mode overridden there.

### Client app shell
- Bootstrap entry: `src/main.ts` → `App` (`src/app/app.ts`), a standalone root component composing `HeaderComponent`, `RouterOutlet`, `FooterComponent`.
- Browser config: `app.config.ts` provides router, client hydration with `withEventReplay()`, and registers `LoaderInterceptor` via the legacy `HTTP_INTERCEPTORS` multi-provider token. Note: `HttpClient` itself is only provided in `app.config.server.ts` via `provideHttpClient(withFetch())` — the browser-side `HttpClient` is currently injected through SSR hydration. New client-only HTTP usage will need `provideHttpClient()` added to `app.config.ts`.
- Server config: `app.config.server.ts` merges `appConfig` with `provideServerRendering(withRoutes(serverRoutes))` and `provideHttpClient(withFetch())`.
- Routes (`app.routes.ts`): `/` → `/characters` (list) · `/character/:id` (view) · `/character/edit/:id` (edit). All three character components are eagerly imported — convert to `loadComponent` if adding more feature areas.

### Cross-cutting: loader
`LoaderService` (`src/app/services/loader.ts`) is a signal-based reference-counted spinner. `LoaderInterceptor` calls `show()` on every outgoing request and `hide()` on completion via `finalize`. Components that bypass `HttpClient` (or call `show()` manually like `CharacterListComponent`) must pair each `show()` with a `hide()` or the spinner will get stuck — the counter never goes below zero but never auto-resets either (call `reset()` if needed).

### Character model
`src/app/models/character.ts` defines the only model — `image` is the only optional field:
```typescript
interface Character { id, name, dateOfBirth, ancestry, image?, patronus, hairColour }
```
Many HP API fields (house, actor, species, alive, wand, etc.) are intentionally excluded.

### Styling and design tokens
Bootstrap 5 CSS and Bootstrap Icons are imported globally via `angular.json` `styles`. Component templates use Bootstrap classes directly — no SCSS toolchain.

`src/styles.css` defines a global CSS custom property system under the `--es-` prefix. All component CSS files use these tokens; avoid hardcoding color or shadow values in components:
- Colors: `--es-primary` (violet #6d28d9), `--es-accent` (amber #f59e0b), `--es-bg`, `--es-text`
- Shadows: `--es-shadow-sm/md/lg`
- Gradients: `--es-gradient`, `--es-gradient-soft`
- Fonts: Inter (body), Cinzel (brand wordmark — already loaded via `styles.css`)
- Utility: `.text-gradient` applies gradient fill via `background-clip: text`

## Known quirks and in-progress work

**`characterist/` directory** — this is a typo (should be `characters` or `characterlist`) but it's the canonical location of `CharacterListComponent`. Do not rename without updating imports.

**`CharacterEditComponent` is broken** (`src/app/character/characteredit.ts`). It imports `form` and `FormField` from `@angular/forms/signals`, an experimental sub-path that may not resolve in Angular 21.1.x. It also sets `this.character.set(data)` where it should be `data[0]`, has no submit handler, and exposes only three of the six model fields. Treat it as a stub.

**Pagination is fake** — `CharacterListComponent` fetches the full ~400-character API response on every page change. The `resource()` loader's `params` reactive dependency is declared but ignored inside the loader body. All pagination is client-side slice of 10 items. `totalPages` is hardcoded to `5`, so only the first 50 characters are reachable.

**Double-loading counter in `CharacterViewComponent`** — calls `loaderService.show()/hide()` manually around its HTTP subscription, but `LoaderInterceptor` already calls them automatically. The counter increments twice per request in this component. Fix by removing the manual calls when the interceptor is in use.

**Cart feature is scaffolded but not implemented** — `HeaderComponent.navigateToCart()` navigates to `/cart` (no route exists), `cartItemCount()` returns a hardcoded `5`, and the "Add to Cart" button in `characterview.html` has no `(click)` handler.

**Debug code in `characterlist.html`** — a second search wrapper with a `[(ngModel)]="searchTest"` checkbox and a debug paragraph is visible in the live UI. Remove before shipping.

**`shared/loader.html` is an empty file** — `LoaderComponent` uses an inline template. The file is an orphaned artifact.

## Project conventions

These are enforced for this repo, not just suggestions (source: `.github/copilot-instructions.md`):

**Angular:**
- **Standalone components only.** Do NOT add `standalone: true` to `@Component` — it is the default in Angular 20+ and the linter flags explicit `true`.
- **Signals for state**, `computed()` for derived state, `input()` / `output()` functions (not decorators).
- `changeDetection: ChangeDetectionStrategy.OnPush` on all components.
- Use native control flow `@if` / `@for` / `@switch` — do not use `*ngIf` / `*ngFor` / `*ngSwitch`.
- Use `class` / `style` bindings, never `ngClass` / `ngStyle`.
- Do not use `@HostBinding` / `@HostListener` — put host bindings in the `host` object of the decorator.
- Use `inject()` instead of constructor injection in services and components.
- Use `NgOptimizedImage` for static images (`NgOptimizedImage` does not work for inline base64 images).
- No arrow functions in templates (Angular templates do not support them).
- Prefer Reactive forms; the in-progress `CharacterEditComponent` uses the experimental `@angular/forms/signals` API (`form()`, `FormField`).
- Do not assume globals like `new Date()` are available in templates.

**TypeScript:**
- Use strict type checking; prefer type inference when obvious.
- Avoid `any`; use `unknown` when the type is uncertain.

**Accessibility:**
- All components must pass AXE checks.
- Follow WCAG AA minimums: focus management, color contrast, ARIA attributes.
