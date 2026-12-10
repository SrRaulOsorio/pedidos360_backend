import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../core/auth/auth.service';
import { extractApiErrorMessage } from '../../core/api/error-utils';
import { User } from '../../core/models/auth.model';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule],
  template: `
    <section class="page">
      <h1>Perfil</h1>
      <p class="muted">Información del usuario autenticado.</p>

      <div *ngIf="loading" class="loading">Cargando perfil...</div>
      <div *ngIf="error" class="error">{{ error }}</div>

      <div *ngIf="user" class="profile-card">
        <p><strong>Nombre:</strong> {{ user.name }}</p>
        <p><strong>Email:</strong> {{ user.email }}</p>
        <p><strong>Rol:</strong> <span class="badge">{{ user.role }}</span></p>
        <p><strong>Activo:</strong> {{ user.is_active ? 'Sí' : 'No' }}</p>
        <p><strong>Creado:</strong> {{ user.created_at | date:'medium' }}</p>
      </div>

      <div class="actions" style="margin-top:1rem;">
        <button class="secondary" (click)="logout()">Cerrar sesión</button>
      </div>
    </section>
  `,
  styles: [`.profile-card p{margin:0.4rem 0;}`],
})
export class ProfileComponent implements OnInit {
  loading = false;
  error = '';
  user: User | null = null;

  constructor(public auth: AuthService) {}

  ngOnInit(): void {
    this.user = this.auth.currentUser();
    if (this.user) return;
    this.loading = true;
    this.auth.loadProfile().subscribe({
      next: (u) => {
        this.user = u;
        this.loading = false;
      },
      error: (err) => {
        this.error = extractApiErrorMessage(err);
        this.loading = false;
      },
    });
  }

  logout(): void {
    this.auth.logout();
  }
}
