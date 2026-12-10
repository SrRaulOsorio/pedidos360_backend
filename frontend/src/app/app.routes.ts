import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { roleGuard } from './core/guards/role.guard';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'perfil' },
  {
    path: 'login',
    loadComponent: () => import('./features/auth/login/login.component').then((m) => m.LoginComponent),
  },
  {
    path: 'perfil',
    canActivate: [authGuard],
    loadComponent: () => import('./features/profile/profile.component').then((m) => m.ProfileComponent),
  },
  {
    path: 'categorias',
    canActivate: [authGuard],
    loadComponent: () => import('./features/categories/categories.component').then((m) => m.CategoriesComponent),
  },
  {
    path: 'productos',
    canActivate: [authGuard],
    loadComponent: () => import('./features/products/products.component').then((m) => m.ProductsComponent),
  },
  {
    path: 'productos/:id',
    canActivate: [authGuard],
    loadComponent: () => import('./features/products/product-detail.component').then((m) => m.ProductDetailComponent),
  },
  {
    path: 'pedidos',
    canActivate: [authGuard],
    loadComponent: () => import('./features/orders/list/orders-list.component').then((m) => m.OrdersListComponent),
  },
  {
    path: 'pedidos/nuevo',
    canActivate: [authGuard, roleGuard],
    data: { roles: ['cliente'] },
    loadComponent: () => import('./features/orders/new/order-new.component').then((m) => m.OrderNewComponent),
  },
  {
    path: 'pedidos/:id',
    canActivate: [authGuard],
    loadComponent: () => import('./features/orders/detail/order-detail.component').then((m) => m.OrderDetailComponent),
  },
  { path: '**', redirectTo: 'perfil' },
];
