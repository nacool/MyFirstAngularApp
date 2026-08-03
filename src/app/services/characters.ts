//generate service for getting characters from api https://hp-api.onrender.com/api/characters
//characters will have name, image, gender, house, dateOfBirth

import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class CharactersService {
  
  constructor(private http: HttpClient) { }

  getCharacters(): Observable<any> {
    return this.http.get<any>('/api/characters');
  }

  getCharacterById(id: string | null): Observable<any> {
    return this.http.get<any>(`/api/getcharacterbyid/${id}`);
  }
}
