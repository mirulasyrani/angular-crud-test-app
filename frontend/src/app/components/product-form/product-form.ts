import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { Product } from '../../models/product.model';
import { Category } from '../../models/category.model';

export interface ProductFormData {
  product: Product | null;
  categories: Category[];
}

@Component({
  selector: 'app-product-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
  ],
  templateUrl: './product-form.html',
  styleUrl: './product-form.scss',
})
export class ProductFormComponent implements OnInit {
  form!: FormGroup;
  isEdit = false;

  private fb = inject(FormBuilder);
  private dialogRef = inject(MatDialogRef<ProductFormComponent>);
  public data: ProductFormData = inject(MAT_DIALOG_DATA);

  constructor() {}

  ngOnInit(): void {
    this.isEdit = !!this.data.product;
    const p = this.data.product;

    this.form = this.fb.group({
      name:        [p?.name        ?? '', [Validators.required, Validators.minLength(2)]],
      sku:         [p?.sku         ?? '', [Validators.required, Validators.pattern(/^[A-Z]{2,5}-\d{3,6}$/)]],
      description: [p?.description ?? '', Validators.required],
      categoryId:  [p?.categoryId  ?? null, Validators.required],
      price:       [p?.price       ?? 0, [Validators.required, Validators.min(0.01)]],
      quantity:    [p?.quantity    ?? 0, [Validators.required, Validators.min(0)]],
      imageUrl:    [p?.imageUrl    ?? ''],
    });
  }

  get f() { return this.form.controls; }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const cat = this.data.categories.find(c => c.id === this.form.value.categoryId);
    this.dialogRef.close({ ...this.form.value, categoryName: cat?.name });
  }

  cancel(): void {
    this.dialogRef.close(null);
  }
}
