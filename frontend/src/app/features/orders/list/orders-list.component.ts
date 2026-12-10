import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { OrdersService } from '../../../core/api/orders.service';
import { AuthService } from '../../../core/auth/auth.service';
import { Order } from '../../../core/models/order.model';
import { extractApiErrorMessage } from '../../../core/api/error-utils';

@Component({
  selector: 'app-orders-list',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <section class="page">
      <div style="display:flex;justify-content:space-between;gap:1rem;align-items:center;flex-wrap:wrap;">
        <div>
          <h1>Pedidos</h1>
          <p class="muted">Listado de pedidos según tu rol.</p>
        </div>
        <a *ngIf="auth.hasRole(['cliente'])" routerLink="/pedidos/nuevo"><button>Nuevo pedido</button></a>
      </div>

      <div *ngIf="loading" class="loading">Cargando pedidos...</div>
      <div *ngIf="error" class="error">{{ error }}</div>

      <table *ngIf="!loading && orders.length">
        <thead>
          <tr><th>ID</th><th>Estado</th><th>Total</th><th>Fecha</th><th></th></tr>
        </thead>
        <tbody>
          <tr *ngFor="let o of orders">
            <td>#{{ o.id }}</td>
            <td><span class="badge">{{ o.status }}</span></td>
            <td>{{ o.total != null ? (o.total | number:'1.2-2') : '-' }}</td>
            <td>{{ o.created_at ? (o.created_at | date:'medium') : '-' }}</td>
            <td><a [routerLink]="['/pedidos', o.id]">Ver detalle</a></td>
          </tr>
        </tbody>
      </table>
      <p *ngIf="!loading && !orders.length && !error" class="muted">No hay pedidos para mostrar.</p>
    </section>
  `,
})
export class OrdersListComponent implements OnInit {
  orders: Order[] = [];
  loading = false;
  error = '';

  constructor(
    private ordersService: OrdersService,
    public auth: AuthService,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    this.loading = true;
    this.ordersService.list().subscribe({
      next: (data) => {
        this.orders = data;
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
}
