import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_URL } from './api.config';
import { Category, CategoryCreateRequest } from '../models/category.model';

@Injectable({ providedIn: 'root' })
export class CategoriesService {
  constructor(private http: HttpClient) {}

  list(): Observable<Category[]> {
    return this.http.get<Category[]>(`${API_URL}/categories`);
  }

  create(payload: CategoryCreateRequest): Observable<Category> {
    return this.http.post<Category>(`${API_URL}/categories`, payload);
  }
}
