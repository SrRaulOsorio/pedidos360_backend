import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ProductsService } from '../../core/api/products.service';
import { Product } from '../../core/models/product.model';
import { extractApiErrorMessage } from '../../core/api/error-utils';

@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <section class="page">
      <p><a routerLink="/productos">← Volver a productos</a></p>
      <h1>Detalle de producto</h1>

      <div *ngIf="loading" class="loading">Cargando producto...</div>
      <div *ngIf="error" class="error">{{ error }}</div>

      <div *ngIf="product" class="profile-card">
        <p><strong>ID:</strong> {{ product.id }}</p>
        <p><strong>Nombre:</strong> {{ product.name }}</p>
        <p><strong>SKU:</strong> {{ product.sku }}</p>
        <p><strong>Precio:</strong> {{ product.price | number:'1.2-2' }}</p>
        <p><strong>Stock:</strong> {{ product.stock }}</p>
        <p><strong>Categoría ID:</strong> {{ product.category_id }}</p>
        <p><strong>Activo:</strong> {{ product.is_active === false ? 'No' : 'Sí' }}</p>
      </div>
    </section>
  `,
  styles: [`.profile-card p{margin:0.4rem 0;}`],
})
export class ProductDetailComponent implements OnInit {
  product: Product | null = null;
  loading = false;
  error = '';

  constructor(
    private route: ActivatedRoute,
    private productsService: ProductsService,
    private cdr: ChangeDetectorRef,
    ) {}

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (!id) {
      this.error = 'ID de producto inválido.';
      return;
    }
    this.loading = true;
    this.productsService.getById(id).subscribe({
      next: (data) => { 
        this.product = data;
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
