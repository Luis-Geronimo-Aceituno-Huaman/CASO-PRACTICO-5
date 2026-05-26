import { Injectable } from '@angular/core';

const KEY = 'fd_token';

@Injectable({ providedIn: 'root' })
export class TokenService {
  getToken(): string | null {
    if (typeof sessionStorage === 'undefined') return null;
    return sessionStorage.getItem(KEY);
  }
  setToken(token: string): void {
    if (typeof sessionStorage === 'undefined') return;
    sessionStorage.setItem(KEY, token);
  }
  clear(): void {
    if (typeof sessionStorage === 'undefined') return;
    sessionStorage.removeItem(KEY);
  }
}
