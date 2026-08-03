import { Component, input, output, ChangeDetectionStrategy } from '@angular/core';
import { computed } from '@angular/core';

@Component({
  selector: 'app-pagination',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <nav aria-label="Page navigation">
      <ul class="pagination es-pagination">
        <li class="page-item" [class.disabled]="currentPage() === 1">
          <a class="page-link" (click)="goToPage(currentPage() - 1)" aria-label="Previous">
            <i class="bi bi-chevron-left"></i>
          </a>
        </li>
        @for(page of totalPagesArray(); track page) {
          <li class="page-item" [class.active]="page === currentPage()">
            <a class="page-link" (click)="goToPage(page)">{{ page }}</a>
          </li>
        }
        <li class="page-item" [class.disabled]="currentPage() === totalPages()">
          <a class="page-link" (click)="goToPage(currentPage() + 1)" aria-label="Next">
            <i class="bi bi-chevron-right"></i>
          </a>
        </li>
      </ul>
    </nav>
  `,
  styles: [`
    .es-pagination {
      gap: 0.35rem;
      margin-bottom: 0;
    }
    .es-pagination .page-item .page-link {
      border: 1px solid var(--es-border);
      color: var(--es-primary-700);
      background: #fff;
      min-width: 40px;
      height: 40px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      border-radius: 0.6rem !important;
      font-weight: 600;
      cursor: pointer;
      transition: background-color 0.2s ease, color 0.2s ease, transform 0.15s ease;
      user-select: none;
    }
    .es-pagination .page-item .page-link:hover {
      background: var(--es-gradient-soft);
      color: var(--es-primary-700);
      transform: translateY(-1px);
    }
    .es-pagination .page-item.active .page-link {
      background: var(--es-gradient);
      border-color: transparent;
      color: #fff;
      box-shadow: 0 6px 16px rgba(109, 40, 217, 0.30);
    }
    .es-pagination .page-item.disabled .page-link {
      color: var(--es-muted);
      background: #f6f4fb;
      cursor: not-allowed;
      pointer-events: none;
      opacity: 0.6;
    }
  `]
})
export class PaginationComponent {
  currentPage = input(1);
  totalPages = input.required<number>();
  pageChanged = output<number>();

  totalPagesArray = computed(() => {
    return Array.from({ length: this.totalPages() }, (_, i) => i + 1);
  });

  goToPage(page: number): void {
    if (page >= 1 && page <= this.totalPages()) {
      this.pageChanged.emit(page);
    }
  }
}
