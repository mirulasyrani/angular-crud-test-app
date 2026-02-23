import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { Product } from '../models/product.model';

const MOCK_PRODUCTS: Product[] = [
  { id: 1, name: 'Wireless Mouse',    sku: 'WM-001', description: 'Ergonomic wireless mouse',      categoryId: 1, categoryName: 'Electronics', price: 29.99,  quantity: 45, imageUrl: '' },
  { id: 2, name: 'Mechanical Keyboard', sku: 'MK-002', description: 'RGB mechanical keyboard',     categoryId: 1, categoryName: 'Electronics', price: 89.99,  quantity: 12, imageUrl: '' },
  { id: 3, name: 'USB-C Hub',         sku: 'UH-003', description: '7-in-1 USB-C hub',              categoryId: 1, categoryName: 'Electronics', price: 49.99,  quantity: 0,  imageUrl: '' },
  { id: 4, name: 'Standing Desk Mat', sku: 'SD-004', description: 'Anti-fatigue standing desk mat', categoryId: 2, categoryName: 'Furniture',   price: 39.99,  quantity: 8,  imageUrl: '' },
  { id: 5, name: 'Monitor Arm',       sku: 'MA-005', description: 'Adjustable monitor arm',         categoryId: 2, categoryName: 'Furniture',   price: 119.99, quantity: 3,  imageUrl: '' },
  { id: 6, name: 'Notebook Pack',     sku: 'NP-006', description: 'Set of 5 notebooks',             categoryId: 3, categoryName: 'Stationery',  price: 12.99,  quantity: 100, imageUrl: '' },
];

let nextId = MOCK_PRODUCTS.length + 1;

@Injectable({
  providedIn: 'root',
})
export class ProductService {
  constructor(private http: HttpClient) {}

  /* ---------- mock helpers (no backend needed) ---------- */

  getMock(search?: string, categoryId?: number): Observable<Product[]> {
    let list = [...MOCK_PRODUCTS];
    if (search) {
      const s = search.toLowerCase();
      list = list.filter(p => p.name.toLowerCase().includes(s) || p.sku.toLowerCase().includes(s));
    }
    if (categoryId) {
      list = list.filter(p => p.categoryId === categoryId);
    }
    return of(list);
  }

  getByIdMock(id: number): Observable<Product | undefined> {
    return of(MOCK_PRODUCTS.find(p => p.id === id));
  }

  createMock(product: Partial<Product>): Observable<Product> {
    const created: Product = { ...product, id: nextId++ } as Product;
    MOCK_PRODUCTS.push(created);
    return of(created);
  }

  updateMock(id: number, product: Partial<Product>): Observable<Product> {
    const idx = MOCK_PRODUCTS.findIndex(p => p.id === id);
    if (idx !== -1) {
      MOCK_PRODUCTS[idx] = { ...MOCK_PRODUCTS[idx], ...product };
    }
    return of(MOCK_PRODUCTS[idx]);
  }

  deleteMock(id: number): Observable<boolean> {
    const idx = MOCK_PRODUCTS.findIndex(p => p.id === id);
    if (idx !== -1) MOCK_PRODUCTS.splice(idx, 1);
    return of(idx !== -1);
  }
}
