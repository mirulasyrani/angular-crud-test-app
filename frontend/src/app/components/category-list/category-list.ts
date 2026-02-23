import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatCardModule } from '@angular/material/card';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatDividerModule } from '@angular/material/divider';
import { CategoryService } from '../../services/category';
import { Category } from '../../models/category.model';

@Component({
  selector: 'app-category-list',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule,
    MatTableModule, MatButtonModule, MatIconModule,
    MatInputModule, MatFormFieldModule, MatCardModule,
    MatTooltipModule, MatSnackBarModule, MatDividerModule,
  ],
  templateUrl: './category-list.html',
  styleUrl: './category-list.scss',
})
export class CategoryListComponent implements OnInit {
  displayedColumns = ['id', 'name', 'description', 'productCount', 'actions'];
  dataSource = new MatTableDataSource<Category>();
  form!: FormGroup;
  editingId: number | null = null;

  constructor(
    private categoryService: CategoryService,
    private snackBar: MatSnackBar,
    private fb: FormBuilder,
  ) {}

  ngOnInit(): void {
    this.initForm();
    this.loadCategories();
  }

  initForm(cat?: Category): void {
    this.form = this.fb.group({
      name:        [cat?.name        ?? '', [Validators.required, Validators.minLength(2)]],
      description: [cat?.description ?? '', Validators.required],
    });
  }

  loadCategories(): void {
    this.categoryService.getAllMock().subscribe((cats: Category[]) => (this.dataSource.data = cats));
  }

  submit(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    const value = this.form.value as Category;
    if (this.editingId) {
      this.categoryService.updateMock(this.editingId, value).subscribe(() => {
        this.loadCategories();
        this.cancelEdit();
        this.snackBar.open('Category updated!', 'Close', { duration: 3000 });
      });
    } else {
      this.categoryService.createMock(value).subscribe(() => {
        this.loadCategories();
        this.initForm();
        this.snackBar.open('Category created!', 'Close', { duration: 3000 });
      });
    }
  }

  startEdit(cat: Category): void {
    this.editingId = cat.id!;
    this.initForm(cat);
  }

  cancelEdit(): void {
    this.editingId = null;
    this.initForm();
  }

  deleteCategory(cat: Category): void {
    if (!confirm('Delete category "' + cat.name + '"?')) return;
    this.categoryService.deleteMock(cat.id!).subscribe(() => {
      this.loadCategories();
      this.snackBar.open('Category deleted.', 'Close', { duration: 3000 });
    });
  }
}
