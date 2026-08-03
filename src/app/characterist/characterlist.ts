import { Component, OnInit, signal, computed, inject, ChangeDetectionStrategy,effect, resource, model } from '@angular/core';
import { NgOptimizedImage } from '@angular/common';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CharactersService } from '../services/characters';
import { LoaderComponent } from '../shared/loader';
import { LoaderService } from '../services/loader';
import { Character } from '../models/character';
import { PaginationComponent } from '../pagination/pagination';
@Component({
  selector: 'app-character-list',
  imports: [FormsModule, NgOptimizedImage, LoaderComponent, PaginationComponent],
  templateUrl: './characterlist.html',
  styleUrls: ['./characterlist.css'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class CharacterListComponent implements OnInit {

  characters= signal<Character[]>([]);
  searchTerm = signal("");
  searchTest: boolean = false;
  private router = inject(Router);
  private charactersService = inject(CharactersService);
  private loaderService = inject(LoaderService);
  currentPage = signal(1);
  totalPages = 5;

  resourceCharacters = resource({
    params: () => ({page: this.currentPage()}),
    loader: async ({}) => {
      this.loaderService.show();
      const data = await this.charactersService.getCharacters().toPromise();
      this.loaderService.hide();
      return data || [];
    }
  });

  constructor() {
   
  }

  ngOnInit(): void {
    
  }

  allCharacters = computed(() => {
    return this.resourceCharacters.value() ?? [];
  });

  filteredCharacters = computed(() => {
    //check if search term is empty, if so return all characters
    let currentPage =  this.currentPage();
    let data: Character[] = this.allCharacters();
    const startIndex = (currentPage - 1) * 10;
    const endIndex = startIndex + 10;
    if (!this.searchTerm()) {
      return data.slice(startIndex, endIndex);
    }else {
      data = data.filter(character => character.name.toLowerCase().includes(this.searchTerm().toLowerCase()));
    }
    return data.slice(startIndex, endIndex);
  });

  editCharacter(id: string): void {
    //navigate to character edit page
    this.router.navigate(['/character/edit', id]);
  }

  viewCharacterDetails(id: string): void {
    //navigate to character details page
    this.router.navigate(['/character', id]);
  }
  

}
