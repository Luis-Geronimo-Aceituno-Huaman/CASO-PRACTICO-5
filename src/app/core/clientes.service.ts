import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { API_CONFIG } from './api.config';
import { ApiResponse, Cliente, ClientePayload } from './models';

/**
 * Módulo Clientes — sec 2.4.3 / 3.7.2 del PDF.
 *   GET    /clientes              (?search=)
 *   GET    /clientes/{id}
 *   POST   /clientes
 *   PUT    /clientes/{id}         (DNI inmutable)
 *   DELETE /clientes/{id}
 */
@Injectable({ providedIn: 'root' })
export class ClientesService {
  private http = inject(HttpClient);
  private base = `${API_CONFIG.baseUrl}/clientes`;

  list(search?: string): Observable<Cliente[]> {
    let params = new HttpParams();
    if (search) params = params.set('search', search);
    return this.http.get<ApiResponse<Cliente[]>>(this.base, { params }).pipe(map((r) => r.data));
  }

  get(id: number): Observable<Cliente> {
    return this.http.get<ApiResponse<Cliente>>(`${this.base}/${id}`).pipe(map((r) => r.data));
  }

  create(payload: ClientePayload): Observable<Cliente> {
    return this.http.post<ApiResponse<Cliente>>(this.base, payload).pipe(map((r) => r.data));
  }

  update(id: number, payload: ClientePayload): Observable<Cliente> {
    return this.http.put<ApiResponse<Cliente>>(`${this.base}/${id}`, payload).pipe(map((r) => r.data));
  }

  remove(id: number): Observable<unknown> {
    return this.http.delete<ApiResponse<unknown>>(`${this.base}/${id}`).pipe(map((r) => r.data));
  }
}
