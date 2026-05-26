import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { API_CONFIG } from './api.config';
import { ApiResponse, Producto, ProductoPayload } from './models';

/**
 * Módulo Productos — sec 2.4.4 del PDF.
 *   GET    /productos        (?search=&categoria=)
 *   GET    /productos/{id}
 *   POST   /productos
 *   PUT    /productos/{id}
 *   DELETE /productos/{id}
 */
@Injectable({ providedIn: 'root' })
export class ProductosService {
  private http = inject(HttpClient);
  private base = `${API_CONFIG.baseUrl}/productos`;

  list(filters: { search?: string; categoria?: string } = {}): Observable<Producto[]> {
    let params = new HttpParams();
    if (filters.search) params = params.set('search', filters.search);
    if (filters.categoria) params = params.set('categoria', filters.categoria);
    return this.http.get<ApiResponse<Producto[]>>(this.base, { params }).pipe(map((r) => r.data));
  }

  get(id: number): Observable<Producto> {
    return this.http.get<ApiResponse<Producto>>(`${this.base}/${id}`).pipe(map((r) => r.data));
  }

  create(payload: ProductoPayload): Observable<Producto> {
    return this.http.post<ApiResponse<Producto>>(this.base, payload).pipe(map((r) => r.data));
  }

  update(id: number, payload: ProductoPayload): Observable<Producto> {
    return this.http.put<ApiResponse<Producto>>(`${this.base}/${id}`, payload).pipe(map((r) => r.data));
  }

  remove(id: number): Observable<unknown> {
    return this.http.delete<ApiResponse<unknown>>(`${this.base}/${id}`).pipe(map((r) => r.data));
  }
}
