import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ProductsService } from '../../core/api/products.service';
import { CategoriesService } from '../../core/api/categories.service';
import { AuthService } from '../../core/auth/auth.service';
import { Product } from '../../core/models/product.model';
import { Category } from '../../core/models/category.model';
import { extractApiErrorMessage } from '../../core/api/error-utils';

@Component({
  selector: 'app-products',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <section class="page">
      <h1>Productos</h1>
      <p class="muted">Catálogo de productos.</p>

      <div *ngIf="loading" class="loading">Cargando productos...</div>
      <div *ngIf="error" class="error">{{ error }}</div>

      <table *ngIf="!loading && products.length">
        <thead>
          <tr><th>ID</th><th>Nombre</th><th>SKU</th><th>Precio</th><th>Stock</th><th>Categoría</th><th>Activo</th><th></th></tr>
        </thead>
        <tbody>
          <tr *ngFor="let p of products">
            <td>{{ p.id }}</td>
            <td>{{ p.name }}</td>
            <td>{{ p.sku }}</td>
            <td>{{ p.price | number:'1.2-2' }}</td>
            <td>{{ p.stock }}</td>
            <td>{{ categoryName(p.category_id) }}</td>
            <td>{{ p.is_active === false ? 'No' : 'Sí' }}</td>
            <td><a [routerLink]="['/productos', p.id]">Ver</a></td>
          </tr>
        </tbody>
      </table>
      <p *ngIf="!loading && !products.length && !error" class="muted">No hay productos.</p>

      <div *ngIf="auth.hasRole(['admin'])" style="margin-top:2rem;">
        <h2>Nuevo producto</h2>
        <form [formGroup]="form" (ngSubmit)="create()">
          <label>Categoría *
            <select formControlName="category_id">
              <option [ngValue]="null">Selecciona una categoría</option>
              <option *ngFor="let c of categories" [ngValue]="c.id">{{ c.name }}</option>
            </select>
          </label>
          <div class="field-error" *ngIf="form.controls.category_id.touched && form.controls.category_id.invalid">La categoría es requerida.</div>

          <label>Nombre *
            <input type="text" formControlName="name" />
          </label>
          <div class="field-error" *ngIf="form.controls.name.touched && form.controls.name.invalid">El nombre es requerido.</div>

          <label>SKU *
            <input type="text" formControlName="sku" />
          </label>
          <div class="field-error" *ngIf="form.controls.sku.touched && form.controls.sku.invalid">El SKU es requerido.</div>

          <label>Precio *
            <input type="number" formControlName="price" min="0" step="0.01" />
          </label>
          <div class="field-error" *ngIf="form.controls.price.touched && form.controls.price.invalid">Precio requerido y mayor o igual a 0.</div>

          <label>Stock *
            <input type="number" formControlName="stock" min="0" step="1" />
          </label>
          <div class="field-error" *ngIf="form.controls.stock.touched && form.controls.stock.invalid">Stock requerido y mayor o igual a 0.</div>

          <label class="inline-check"><input type="checkbox" formControlName="is_active" /> Activo</label>

          <div *ngIf="createError" class="error">{{ createError }}</div>
          <div *ngIf="success" class="success">{{ success }}</div>

          <button type="submit" [disabled]="creating">{{ creating ? 'Creando...' : 'Crear producto' }}</button>
        </form>
      </div>
    </section>
  `,
  styles: [`.field-error{color:#b91c1c;font-size:0.85rem;margin-top:-0.25rem;} .inline-check{display:flex;gap:0.5rem;align-items:center;} .inline-check input{width:auto;}`],
})
export class ProductsComponent implements OnInit {
  products: Product[] = [];
  categories: Category[] = [];
  loading = false;
  error = '';
  creating = false;
  createError = '';
  success = '';
  form;

  constructor(
    private productsService: ProductsService,
    private categoriesService: CategoriesService,
    public auth: AuthService,
    private fb: FormBuilder,
    private cdr: ChangeDetectorRef,
  ) {
    this.form = this.fb.group({
      category_id: [null as number | null, Validators.required],
      name: ['', Validators.required],
      sku: ['', Validators.required],
      price: [0, [Validators.required, Validators.min(0)]],
      stock: [0, [Validators.required, Validators.min(0)]],
      is_active: [true],
    });
  }

  ngOnInit(): void {
    this.load();
    this.loadCategories();
  }

  load(): void {
    this.loading = true;
    this.error = '';
    this.cdr.markForCheck();
    this.productsService.list().subscribe({
      next: (data) => {
        this.products = data;
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: (err) => {
        this.error = extractApiErrorMessage(err);
        this.loading = false;
        this.cdr.markForCheck();
      },
    });
  }

  loadCategories(): void {
    this.categoriesService.list().subscribe({
      next: (data) => {
        this.categories = data;
        this.cdr.markForCheck();
      },
      error: () => { /* no bloquea la vista; el select puede quedar vacío */ },
    });
  }

  categoryName(id: number): string {
    return this.categories.find((c) => c.id === id)?.name || `#${id}`;
  }

  create(): void {
    this.createError = '';
    this.success = '';
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.creating = true;
    const v = this.form.value;
    this.productsService.create({
      category_id: Number(v.category_id),
      name: v.name ?? '',
      sku: v.sku ?? '',
      price: Number(v.price),
      stock: Number(v.stock),
      is_active: v.is_active ?? true,
    }).subscribe({
      next: () => {
        this.success = 'Producto creado correctamente.';
        this.creating = false;
        this.form.reset({ category_id: null, name: '', sku: '', price: 0, stock: 0, is_active: true });
        this.cdr.markForCheck();
        this.load();
      },
      error: (err) => {
        this.createError = extractApiErrorMessage(err);
        this.creating = false;
        this.cdr.markForCheck();
      },
    });
  }
}
