import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { Category } from '../models/category.model';

const MOCK_CATEGORIES: Category[] = [
  { id: 1, name: 'Electronics',  description: 'Electronic devices and accessories', productCount: 3 },
  { id: 2, name: 'Furniture',    description: 'Office and home furniture',          productCount: 2 },
  { id: 3, name: 'Stationery',   description: 'Paper products and writing tools',   productCount: 1 },
];

let nextCatId = MOCK_CATEGORIES.length + 1;

@Injectable({
  providedIn: 'root',
})
export class CategoryService {
  constructor(private http: HttpClient) {}

  /* ---------- mock helpers ---------- */

  getAllMock(): Observable<Category[]> {
    return of([...MOCK_CATEGORIES]);
  }

  getByIdMock(id: number): Observable<Category | undefined> {
    return of(MOCK_CATEGORIES.find(c => c.id === id));
  }

  createMock(category: Partial<Category>): Observable<Category> {
    const created: Category = { ...category, id: nextCatId++, productCount: 0 } as Category;
    MOCK_CATEGORIES.push(created);
    return of(created);
  }

  updateMock(id: number, category: Partial<Category>): Observable<Category> {
    const idx = MOCK_CATEGORIES.findIndex(c => c.id === id);
    if (idx !== -1) {
      MOCK_CATEGORIES[idx] = { ...MOCK_CATEGORIES[idx], ...category };
    }
    return of(MOCK_CATEGORIES[idx]);
  }

  deleteMock(id: number): Observable<boolean> {
    const idx = MOCK_CATEGORIES.findIndex(c => c.id === id);
    if (idx !== -1) MOCK_CATEGORIES.splice(idx, 1);
    return of(idx !== -1);
  }
}
