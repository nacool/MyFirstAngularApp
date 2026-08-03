import { Routes } from '@angular/router';
import { CharacterListComponent } from './characterist/characterlist';
import { CharacterViewComponent } from './character/characterview';
import { CharacterEditComponent } from './character/characteredit';

export const routes: Routes = [
  { path: '', redirectTo: '/characters', pathMatch: 'full' },
  { path: 'character/edit/:id', component: CharacterEditComponent },
  { path: 'characters', component: CharacterListComponent },
  { path: 'character/:id', loadComponent:() => CharacterViewComponent }
];
