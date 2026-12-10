import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '../../../core/auth/auth.service';
import { extractApiErrorMessage } from '../../../core/api/error-utils';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <section class="page" style="max-width:480px;margin:2rem auto;">
      <h1>Iniciar sesión</h1>
      <p class="muted">Ingresa con tu correo y contraseña.</p>

      <form [formGroup]="form" (ngSubmit)="submit()">
        <label>
          Email
          <input type="email" formControlName="email" placeholder="correo@ejemplo.com" />
        </label>
        <div class="field-error" *ngIf="form.controls.email.touched && form.controls.email.invalid">
          El email es requerido y debe ser válido.
        </div>

        <label>
          Contraseña
          <input type="password" formControlName="password" placeholder="Tu contraseña" />
        </label>
        <div class="field-error" *ngIf="form.controls.password.touched && form.controls.password.invalid">
          La contraseña es requerida.
        </div>

        <div class="error" *ngIf="error">{{ error }}</div>

        <button type="submit" [disabled]="loading">
          {{ loading ? 'Ingresando...' : 'Ingresar' }}
        </button>
      </form>
    </section>
  `,
  styles: [`.field-error{color:#b91c1c;font-size:0.85rem;margin-top:-0.25rem;}`],
})
export class LoginComponent implements OnInit {
  loading = false;
  error = '';

  form;

  constructor(
    private fb: FormBuilder,
    private auth: AuthService,
    private router: Router,
    private route: ActivatedRoute,
  ) {
    this.form = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required]],
    });
  }

  ngOnInit(): void {
    const msg = this.auth.consumeSessionMessage();
    if (msg) this.error = msg;
  }

  submit(): void {
    this.error = '';
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.loading = true;
    const payload = {
      email: this.form.value.email ?? '',
      password: this.form.value.password ?? '',
    };
    this.auth.login(payload).subscribe({
      next: () => {
        this.auth.loadProfile().subscribe({
          next: () => {
            this.loading = false;
            const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl') || '/perfil';
            this.router.navigateByUrl(returnUrl);
          },
          error: (err) => {
            this.loading = false;
            this.error = extractApiErrorMessage(err);
          },
        });
      },
      error: (err) => {
        this.loading = false;
        this.error = extractApiErrorMessage(err);
      },
    });
  }
}
