import { Routes } from '@angular/router';
import { DashboardComponent } from './components/dashboard/dashboard';
import { ProductListComponent } from './components/product-list/product-list';
import { CategoryListComponent } from './components/category-list/category-list';

export const routes: Routes = [
  { path: '',           redirectTo: 'dashboard', pathMatch: 'full' },
  { path: 'dashboard',  component: DashboardComponent },
  { path: 'products',   component: ProductListComponent },
  { path: 'categories', component: CategoryListComponent },
  { path: '**',         redirectTo: 'dashboard' },
];
