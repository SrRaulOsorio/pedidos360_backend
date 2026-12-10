import { Injectable, computed, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap, map } from 'rxjs';
import { API_URL } from '../api/api.config';
import { LoginRequest, LoginResponse, User, UserRole } from '../models/auth.model';

const TOKEN_KEY = 'pedidos360_token';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly currentUserSignal = signal<User | null>(null);
  private readonly sessionMessageSignal = signal<string>('');

  readonly currentUser = this.currentUserSignal.asReadonly();
  readonly isAuthenticated = computed(() => !!this.getToken());
  readonly role = computed<UserRole | null>(() => this.currentUserSignal()?.role ?? null);
  readonly sessionMessage = this.sessionMessageSignal.asReadonly();

  constructor(private http: HttpClient, private router: Router) {}

  login(payload: LoginRequest): Observable<void> {
    return this.http.post<LoginResponse>(`${API_URL}/auth/login`, payload).pipe(
      tap((res) => this.setToken(res.access_token)),
      map(() => void 0),
    );
  }

  loadProfile(): Observable<User> {
    return this.http.get<User>(`${API_URL}/users/me`).pipe(
      tap((user) => this.currentUserSignal.set(user)),
    );
  }

  logout(redirect = true): void {
    localStorage.removeItem(TOKEN_KEY);
    this.currentUserSignal.set(null);
    if (redirect) {
      this.router.navigate(['/login']);
    }
  }

  getToken(): string | null {
    return localStorage.getItem(TOKEN_KEY);
  }

  setToken(token: string): void {
    localStorage.setItem(TOKEN_KEY, token);
  }

  hasRole(roles: UserRole[]): boolean {
    const role = this.currentUserSignal()?.role;
    return !!role && roles.includes(role);
  }

  setCurrentUser(user: User | null): void {
    this.currentUserSignal.set(user);
  }

  setSessionMessage(message: string): void {
    this.sessionMessageSignal.set(message);
  }

  consumeSessionMessage(): string {
    const msg = this.sessionMessageSignal();
    this.sessionMessageSignal.set('');
    return msg;
  }
}
