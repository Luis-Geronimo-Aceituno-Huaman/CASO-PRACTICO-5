import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map, tap } from 'rxjs';
import { API_CONFIG } from './api.config';
import { LoginResponse, UsuarioSesion } from './models';
import { TokenService } from './token.service';

const USER_KEY = 'fd_admin_session';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private tokens = inject(TokenService);

  readonly user = signal<UsuarioSesion | null>(this.restoreSession());

  isAuthenticated(): boolean {
    return this.user() !== null && this.tokens.getToken() !== null;
  }

  /** POST /login — sec 2.4.2 / 3.7.1 del PDF. */
  login(username: string, password: string): Observable<UsuarioSesion> {
    return this.http
      .post<LoginResponse>(`${API_CONFIG.baseUrl}/login`, { username, password })
      .pipe(
        tap((res) => {
          this.tokens.setToken(res.token);
          this.user.set(res.usuario);
          this.persistSession(res.usuario);
        }),
        map((res) => res.usuario),
      );
  }

  /** POST /logout — sec 2.4.2. */
  logout(): Observable<unknown> {
    return this.http.post(`${API_CONFIG.baseUrl}/logout`, {}).pipe(
      tap(() => this.clearSession()),
    );
  }

  clearSession(): void {
    this.user.set(null);
    this.tokens.clear();
    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.removeItem(USER_KEY);
    }
  }

  private persistSession(usuario: UsuarioSesion): void {
    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.setItem(USER_KEY, JSON.stringify(usuario));
    }
  }

  private restoreSession(): UsuarioSesion | null {
    if (typeof sessionStorage === 'undefined') return null;
    const raw = sessionStorage.getItem(USER_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as UsuarioSesion;
    } catch {
      return null;
    }
  }
}
