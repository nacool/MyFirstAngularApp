import { Component, OnInit, signal, inject, ChangeDetectionStrategy } from "@angular/core";
import { NgOptimizedImage } from "@angular/common";
import { ActivatedRoute } from "@angular/router";
import { CharactersService } from "../services/characters";
import { Character } from "../models/character";
import { LoaderComponent } from "../shared/loader";
import { LoaderService } from "../services/loader";
@Component({
    selector: 'app-character-view',
    templateUrl: './characterview.html',
    imports: [NgOptimizedImage, LoaderComponent],
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class CharacterViewComponent implements OnInit {
    public character = signal<Character | null>(null);
    private route = inject(ActivatedRoute);
    private charactersService = inject(CharactersService);
    private loaderService = inject(LoaderService);
    constructor() { }

    ngOnInit(): void {
        this.loaderService.show();
        const id = this.route.snapshot.paramMap.get('id');
        if(id) {
        this.charactersService.getCharacterById(id).subscribe(data => {
            if (data && data.length > 0) {
          this.character.set(data[0]);
        }
        this.loaderService.hide();
        });
        }
    }
}