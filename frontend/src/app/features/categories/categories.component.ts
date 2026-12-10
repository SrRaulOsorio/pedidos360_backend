import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { CategoriesService } from '../../core/api/categories.service';
import { AuthService } from '../../core/auth/auth.service';
import { Category } from '../../core/models/category.model';
import { extractApiErrorMessage } from '../../core/api/error-utils';

@Component({
  selector: 'app-categories',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <section class="page">
      <h1>Categorías</h1>
      <p class="muted">Listado de categorías disponibles.</p>

      <div *ngIf="loading" class="loading">Cargando categorías...</div>
      <div *ngIf="error" class="error">{{ error }}</div>

      <table *ngIf="!loading && categories.length">
        <thead>
          <tr><th>ID</th><th>Nombre</th><th>Descripción</th><th>Activa</th></tr>
        </thead>
        <tbody>
          <tr *ngFor="let c of categories">
            <td>{{ c.id }}</td>
            <td>{{ c.name }}</td>
            <td>{{ c.description || '-' }}</td>
            <td>{{ c.is_active === false ? 'No' : 'Sí' }}</td>
          </tr>
        </tbody>
      </table>
      <p *ngIf="!loading && !categories.length && !error" class="muted">No hay categorías.</p>

      <div *ngIf="auth.hasRole(['admin'])" style="margin-top:2rem;">
        <h2>Nueva categoría</h2>
        <form [formGroup]="form" (ngSubmit)="create()">
          <label>Nombre *
            <input type="text" formControlName="name" />
          </label>
          <div class="field-error" *ngIf="form.controls.name.touched && form.controls.name.invalid">El nombre es requerido.</div>

          <label>Descripción
            <textarea formControlName="description" rows="2"></textarea>
          </label>

          <label class="inline-check">
            <input type="checkbox" formControlName="is_active" /> Activa
          </label>

          <div *ngIf="createError" class="error">{{ createError }}</div>
          <div *ngIf="success" class="success">{{ success }}</div>

          <button type="submit" [disabled]="creating">{{ creating ? 'Creando...' : 'Crear categoría' }}</button>
        </form>
      </div>
    </section>
  `,
  styles: [`.field-error{color:#b91c1c;font-size:0.85rem;margin-top:-0.25rem;} .inline-check{display:flex;gap:0.5rem;align-items:center;} .inline-check input{width:auto;}`],
})
export class CategoriesComponent implements OnInit {
  categories: Category[] = [];
  loading = false;
  error = '';
  creating = false;
  createError = '';
  success = '';
  form;

  constructor(
    private categoriesService: CategoriesService,
    public auth: AuthService,
    private fb: FormBuilder,
    private cdr: ChangeDetectorRef,
  ) {
    this.form = this.fb.group({
      name: ['', Validators.required],
      description: [''],
      is_active: [true],
    });
  }

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading = true;
    this.error = '';
    this.categoriesService.list().subscribe({
      next: (data) => {
        this.categories = data;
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

  create(): void {
    this.createError = '';
    this.success = '';
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.creating = true;
    const payload = {
      name: this.form.value.name ?? '',
      description: this.form.value.description || undefined,
      is_active: this.form.value.is_active ?? true,
    };
    this.categoriesService.create(payload).subscribe({
      next: () => {
        this.success = 'Categoría creada correctamente.';
        this.creating = false;
        this.form.reset({ name: '', description: '', is_active: true });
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
