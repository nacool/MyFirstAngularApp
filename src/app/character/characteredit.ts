//create component for editing character details. use signals and form fields to edit character details.
import { Component, OnInit, signal, inject,ChangeDetectionStrategy } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { CharactersService } from '../services/characters';
import { Character } from '../models/character';
import { form, FormField } from '@angular/forms/signals';
@Component({
  selector: 'app-character-edit',
  imports: [FormField],
  templateUrl: './characteredit.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class CharacterEditComponent implements OnInit {
  character = signal<Character>({
    name: '',
    dateOfBirth: '',
    ancestry: '',    
    id: '',
    patronus: '',
    hairColour: ''
  });
  private route = inject(ActivatedRoute);
  private charactersService = inject(CharactersService);
  editCharacterForm = form(this.character);

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.charactersService.getCharacterById(id).subscribe(data => {
        this.character.set(data);
      });
    }
  }
  
}