import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormArray, FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ProductsService } from '../../../core/api/products.service';
import { OrdersService } from '../../../core/api/orders.service';
import { Product } from '../../../core/models/product.model';
import { extractApiErrorMessage } from '../../../core/api/error-utils';

@Component({
  selector: 'app-order-new',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <section class="page">
      <p><a routerLink="/pedidos">← Volver a pedidos</a></p>
      <h1>Nuevo pedido</h1>
      <p class="muted">Selecciona productos y cantidades. El total mostrado es estimado; el total real lo calcula el backend.</p>

      <div *ngIf="loadingProducts" class="loading">Cargando productos...</div>
      <div *ngIf="loadError" class="error">{{ loadError }}</div>

      <form [formGroup]="form" (ngSubmit)="submit()" *ngIf="!loadingProducts">
        <label>Notas (opcional)
          <textarea formControlName="notes" rows="2"></textarea>
        </label>

        <h3>Ítems</h3>
        <div formArrayName="items" class="items">
          <div class="item-row" *ngFor="let item of items.controls; let i = index" [formGroupName]="i">
            <label>Producto *
              <select formControlName="product_id">
                <option [ngValue]="null">Selecciona...</option>
                <option *ngFor="let p of products" [ngValue]="p.id">
                  {{ p.name }} (SKU: {{ p.sku }}) - {{ p.price | number:'1.2-2' }}
                </option>
              </select>
            </label>
            <label>Cantidad *
              <input type="number" min="1" step="1" formControlName="quantity" />
            </label>
            <div class="item-subtotal">
              Subtotal: {{ itemSubtotal(i) | number:'1.2-2' }}
            </div>
            <button type="button" class="danger" (click)="removeItem(i)" [disabled]="items.length === 1">Quitar</button>
          </div>
        </div>

        <div class="field-error" *ngIf="itemsInvalid">Cada ítem debe tener producto y cantidad mayor a 0.</div>
        <div class="actions">
          <button type="button" class="secondary" (click)="addItem()">Agregar ítem</button>
        </div>

        <div class="total-box">
          <strong>Total estimado:</strong> {{ estimatedTotal() | number:'1.2-2' }}
          <div class="muted" style="font-size:0.85rem;">Estimado en UI. El backend calcula el total real.</div>
        </div>

        <div *ngIf="error" class="error">{{ error }}</div>
        <div *ngIf="success" class="success">{{ success }}</div>

        <button type="submit" [disabled]="submitting">{{ submitting ? 'Creando pedido...' : 'Crear pedido' }}</button>
      </form>
    </section>
  `,
  styles: [`
    .items{display:grid;gap:0.75rem;}
    .item-row{display:grid;grid-template-columns:2fr 1fr 1fr auto;gap:0.75rem;align-items:end;padding:0.75rem;border:1px solid #e5e7eb;border-radius:8px;}
    .item-subtotal{padding:0.6rem 0;color:#374151;}
    .total-box{margin:1rem 0;padding:0.75rem;background:#f9fafb;border:1px solid #e5e7eb;border-radius:8px;}
    .field-error{color:#b91c1c;font-size:0.9rem;margin:0.5rem 0;}
    @media (max-width:800px){.item-row{grid-template-columns:1fr;}}
  `],
})
export class OrderNewComponent implements OnInit {
  products: Product[] = [];
  loadingProducts = false;
  loadError = '';
  submitting = false;
  error = '';
  success = '';
  itemsInvalid = false;
  form;

  constructor(
    private fb: FormBuilder,
    private productsService: ProductsService,
    private ordersService: OrdersService,
    private router: Router,
    private cdr: ChangeDetectorRef,
  ) {
    this.form = this.fb.group({
      notes: [''],
      items: this.fb.array([this.createItemGroup()]),
    });
  }
  ngOnInit(): void {
    this.loadingProducts = true;
    this.productsService.list().subscribe({
      next: (data) => { 
        this.products = data;
        this.loadingProducts = false; 
        this.cdr.markForCheck();
    },
      error: (err) => { 
        this.loadError = extractApiErrorMessage(err); 
        this.loadingProducts = false; 
        this.cdr.markForCheck();
    },
    });
  }

  get items(): FormArray {
    return this.form.get('items') as FormArray;
  }

  createItemGroup() {
    return this.fb.group({
      product_id: [null as number | null, Validators.required],
      quantity: [1, [Validators.required, Validators.min(1)]],
    });
  }

  addItem(): void { this.items.push(this.createItemGroup()); }

  removeItem(index: number): void {
    if (this.items.length > 1) this.items.removeAt(index);
  }

  itemSubtotal(index: number): number {
    const row = this.items.at(index).value as { product_id: number | null; quantity: number };
    const product = this.products.find((p) => p.id === Number(row.product_id));
    const qty = Number(row.quantity) || 0;
    return (product?.price || 0) * qty;
  }

  estimatedTotal(): number {
    return this.items.controls.reduce((sum, _, i) => sum + this.itemSubtotal(i), 0);
  }

  submit(): void {
    this.error = '';
    this.success = '';
    this.itemsInvalid = false;


    if (this.form.invalid || this.items.length === 0) {
      this.form.markAllAsTouched();
      this.itemsInvalid = this.items.length === 0 || this.items.controls.some((c) => c.invalid);
      return;
    }

    // extra validation
    const items = this.items.controls.map((c) => {
      const v = c.value as { product_id: number | null; quantity: number };
      return { product_id: Number(v.product_id), quantity: Number(v.quantity) };
    });
    
    if (items.some((it) => !it.product_id || it.quantity <= 0)) {
      this.itemsInvalid = true;
      return;
    }

    this.submitting = true;
    const payload = {
      notes: this.form.value.notes || undefined,
      items,
    };
    this.ordersService.create(payload).subscribe({
      next: (order) => {
        this.submitting = false;
        this.success = `Pedido #${order.id} creado correctamente.`;
        this.router.navigate(['/pedidos', order.id]);
        this.cdr.markForCheck();
      },
      error: (err) => {
        this.error = extractApiErrorMessage(err);
        this.submitting = false;
        this.cdr.markForCheck();
      },
    });
  }
}
