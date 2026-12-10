import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { OrdersService } from '../../../core/api/orders.service';
import { AuthService } from '../../../core/auth/auth.service';
import { Order, OrderStatus } from '../../../core/models/order.model';
import { extractApiErrorMessage } from '../../../core/api/error-utils';

@Component({
  selector: 'app-order-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  template: `
    <section class="page">
      <p><a routerLink="/pedidos">← Volver a pedidos</a></p>
      <h1>Detalle de pedido</h1>

      <div *ngIf="loading" class="loading">Cargando pedido...</div>
      <div *ngIf="error" class="error">{{ error }}</div>
      <div *ngIf="statusError" class="error">{{ statusError }}</div>
      <div *ngIf="statusSuccess" class="success">{{ statusSuccess }}</div>

      <div *ngIf="order">
        <p><strong>ID:</strong> #{{ order.id }}</p>
        <p><strong>Estado:</strong> <span class="badge">{{ order.status }}</span></p>
        <p><strong>Total:</strong> {{ order.total != null ? (order.total | number:'1.2-2') : '-' }}</p>
        <p><strong>Notas:</strong> {{ order.notes || '-' }}</p>
        <p><strong>Fecha:</strong> {{ order.created_at ? (order.created_at | date:'medium') : '-' }}</p>

        <h3>Ítems</h3>
        <table *ngIf="order.items?.length; else noItems">
          <thead><tr><th>Producto</th><th>Cantidad</th><th>Precio unit.</th><th>Subtotal</th></tr></thead>
          <tbody>
            <tr *ngFor="let it of order.items">
              <td>{{ it.product_name || it.name || ('#' + it.product_id) }}</td>
              <td>{{ it.quantity }}</td>
              <td>{{ it.unit_price != null ? (it.unit_price | number:'1.2-2') : '-' }}</td>
              <td>{{ it.subtotal != null ? (it.subtotal | number:'1.2-2') : '-' }}</td>
            </tr>
          </tbody>
        </table>
        <ng-template #noItems><p class="muted">Sin ítems para mostrar.</p></ng-template>

        <div *ngIf="canChangeStatus()" style="margin-top:1.5rem; padding-top:1rem; border-top:1px solid #e5e7eb;">
          <h3>Cambiar estado</h3>
          <div class="actions" style="align-items:end;">
            <label>Nuevo estado
              <select [(ngModel)]="selectedStatus">
                <option value="pendiente">pendiente</option>
                <option value="pagado">pagado</option>
                <option value="cancelado">cancelado</option>
              </select>
            </label>
            <button (click)="changeStatus()" [disabled]="changingStatus">{{ changingStatus ? 'Actualizando...' : 'Actualizar estado' }}</button>
          </div>
        </div>
      </div>
    </section>
  `,
})
export class OrderDetailComponent implements OnInit {
  order: Order | null = null;
  loading = false;
  error = '';
  statusError = '';
  statusSuccess = '';
  changingStatus = false;
  selectedStatus: OrderStatus = 'pendiente';

  constructor(
    private route: ActivatedRoute,
    private ordersService: OrdersService,
    public auth: AuthService,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (!id) { this.error = 'ID de pedido inválido.'; return; }
    this.loading = true;
    this.error = '';
    this.ordersService.getById(id).subscribe({
      next: (data) => {
        this.order = data;
        this.selectedStatus = data.status;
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

  canChangeStatus(): boolean {
    return this.auth.hasRole(['admin', 'soporte']);
  }

  changeStatus(): void {
    if (!this.order) return;
    this.statusError = '';
    this.statusSuccess = '';
    this.changingStatus = true;
    this.ordersService.updateStatus(this.order.id, this.selectedStatus).subscribe({
      next: (updated) => {
        this.order = updated;
        this.selectedStatus = updated.status;
        this.statusSuccess = 'Estado actualizado correctamente.';
        this.changingStatus = false;
        this.cdr.markForCheck();
      },
      error: (err) => {
        this.statusError = extractApiErrorMessage(err);
        this.changingStatus = false;
        this.cdr.markForCheck();
      },
    });
  }
}
