import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '../../environments/environment';
import {
  Category,
  RestaurantDTO,
  UpdateRestaurantCategoriesRequest,
} from '../model/restaurant.model';

@Injectable({ providedIn: 'root' })
export class RestaurantService {
  private readonly baseUrl = `${environment.apiUrl}`;

  constructor(private http: HttpClient) {}

  /**
   * Get current restaurant (établissement) snapshot for the logged-in user.
   * GET /etablissements/me
   */
  getMine(): Observable<RestaurantDTO> {
    return this.http.get<RestaurantDTO>(`${this.baseUrl}/restaurants/me`).pipe(
      map(r => ({
        ...r,
        // normalize in case backend returns null/undefined
        categoryIds: Array.isArray(r.categoryIds) ? r.categoryIds.map(Number) : [],
        categories: Array.isArray(r.categories) ? r.categories : [],

      }))
    );
  }

  /**
   * Update selected categories for current restaurant.
   * PUT /etablissements/me/categories  { categoryIds: number[] }
   */
  updateMyCategories(categoryIds: number[]): Observable<RestaurantDTO> {
    const body: UpdateRestaurantCategoriesRequest = { categoryIds: categoryIds?.map(Number) ?? [] };
    return this.http
      .put<RestaurantDTO>(`${this.baseUrl}/restaurants/me/categories`, body)
      .pipe(
        map(r => ({
          ...r,
          categoryIds: Array.isArray(r.categoryIds) ? r.categoryIds.map(Number) : [],
          categories: Array.isArray(r.categories) ? r.categories : [],

        }))
      );
  }

  /**
   * List catalog categories (to populate the chooser).
   * GET /categories
   */ 
  listCategories(): Observable<Category[]> {
    return this.http
      .get<Category[]>(`${this.baseUrl}/categories`)
      .pipe(map(list => (Array.isArray(list) ? list : [])));
  }
}
