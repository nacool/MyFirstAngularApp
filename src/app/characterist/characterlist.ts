import { Component, OnInit, signal, computed, inject, ChangeDetectionStrategy,effect } from '@angular/core';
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
  private router = inject(Router);
  private charactersService = inject(CharactersService);
  private loaderService = inject(LoaderService);
  currentPage = signal(1);
  totalPages = 5;

  constructor() {
    effect(() => {
      let currentPage =  this.currentPage();
      this.loaderService.show();
      this.charactersService.getCharacters().subscribe(data => {
        //filter pages based on currentPage and totalPages
        const startIndex = (currentPage - 1) * 10;
        const endIndex = startIndex + 10;
        data = data.slice(startIndex, endIndex);
        this.characters.set(data);
        this.loaderService.hide();
      });  
    });
  }

  ngOnInit(): void {
    this.loaderService.show();
    this.charactersService.getCharacters().subscribe(data => {
      //filter pages based on currentPage and totalPages
      const startIndex = (this.currentPage() - 1) * 10;
      const endIndex = startIndex + 10;
      data = data.slice(startIndex, endIndex);
      this.characters.set(data);
      this.loaderService.hide();
    });
  }

  filteredCharacters = computed(() => {
    //check if search term is empty, if so return all characters
    if (!this.searchTerm()) {
      return this.characters();
    }
    return this.characters().filter(character => character.name.toLowerCase().includes(this.searchTerm()));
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
