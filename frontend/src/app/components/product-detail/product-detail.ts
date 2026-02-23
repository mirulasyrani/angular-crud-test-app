import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDividerModule } from '@angular/material/divider';
import { Product } from '../../models/product.model';

@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatButtonModule, MatIconModule, MatDividerModule],
  templateUrl: './product-detail.html',
  styleUrl: './product-detail.scss',
})
export class ProductDetailComponent {
  public dialogRef = inject(MatDialogRef<ProductDetailComponent>);
  public data: { product: Product } = inject(MAT_DIALOG_DATA);

  close(): void {
    this.dialogRef.close();
  }

  getStockLabel(qty: number): string {
    if (qty === 0) return 'Out of Stock';
    if (qty <= 5)  return 'Critical';
    if (qty <= 10) return 'Low Stock';
    return 'In Stock';
  }

  getStockClass(qty: number): string {
    if (qty === 0 || qty <= 5)  return 'warn';
    if (qty <= 10)              return 'accent';
    return 'ok';
  }
}
