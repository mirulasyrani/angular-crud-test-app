import { Component, OnInit, ViewChild, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatPaginatorModule, MatPaginator } from '@angular/material/paginator';
import { MatSortModule, MatSort } from '@angular/material/sort';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { ProductService } from '../../services/product';
import { CategoryService } from '../../services/category';
import { Product } from '../../models/product.model';
import { Category } from '../../models/category.model';
import { ProductFormComponent } from '../product-form/product-form';
import { ProductDetailComponent } from '../product-detail/product-detail';

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [
    CommonModule, FormsModule,
    MatTableModule, MatPaginatorModule, MatSortModule,
    MatInputModule, MatFormFieldModule, MatButtonModule,
    MatIconModule, MatSelectModule, MatCardModule,
    MatChipsModule, MatTooltipModule, MatDialogModule, MatSnackBarModule,
  ],
  templateUrl: './product-list.html',
  styleUrl: './product-list.scss',
})
export class ProductListComponent implements OnInit, AfterViewInit {
  displayedColumns = ['sku', 'name', 'categoryName', 'price', 'quantity', 'status', 'actions'];
  dataSource = new MatTableDataSource<Product>();
  categories: Category[] = [];
  searchTerm = '';
  selectedCategory: number | null = null;

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  constructor(
    private productService: ProductService,
    private categoryService: CategoryService,
    private dialog: MatDialog,
    private snackBar: MatSnackBar,
  ) {}

  ngOnInit(): void {
    this.loadCategories();
    this.loadProducts();
  }

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
  }

  loadProducts(): void {
    this.productService.getMock(
      this.searchTerm || undefined,
      this.selectedCategory || undefined,
    ).subscribe((products: Product[]) => (this.dataSource.data = products));
  }

  loadCategories(): void {
    this.categoryService.getAllMock().subscribe((cats: Category[]) => (this.categories = cats));
  }

  onSearch(): void {
    this.loadProducts();
  }

  onCategoryFilter(): void {
    this.loadProducts();
  }

  clearFilters(): void {
    this.searchTerm = '';
    this.selectedCategory = null;
    this.loadProducts();
  }

  getStockStatus(qty: number): { label: string; color: string } {
    if (qty === 0)  return { label: 'Out of Stock', color: 'warn' };
    if (qty <= 5)   return { label: 'Critical',     color: 'warn' };
    if (qty <= 10)  return { label: 'Low Stock',    color: 'accent' };
    return              { label: 'In Stock',       color: 'primary' };
  }

  openAddDialog(): void {
    const ref = this.dialog.open(ProductFormComponent, {
      width: '560px',
      data: { product: null, categories: this.categories },
    });
    ref.afterClosed().subscribe((result: Product | null) => {
      if (result) {
        this.productService.createMock(result).subscribe(() => {
          this.loadProducts();
          this.snackBar.open('Product created successfully!', 'Close', { duration: 3000 });
        });
      }
    });
  }

  openEditDialog(product: Product): void {
    const ref = this.dialog.open(ProductFormComponent, {
      width: '560px',
      data: { product: { ...product }, categories: this.categories },
    });
    ref.afterClosed().subscribe((result: Product | null) => {
      if (result && product.id) {
        this.productService.updateMock(product.id, result).subscribe(() => {
          this.loadProducts();
          this.snackBar.open('Product updated successfully!', 'Close', { duration: 3000 });
        });
      }
    });
  }

  viewDetail(product: Product): void {
    this.dialog.open(ProductDetailComponent, {
      width: '500px',
      data: { product },
    });
  }

  deleteProduct(product: Product): void {
    if (!confirm(`Delete "${product.name}"?`)) return;
    this.productService.deleteMock(product.id!).subscribe(() => {
      this.loadProducts();
      this.snackBar.open('Product deleted.', 'Close', { duration: 3000 });
    });
  }
}
