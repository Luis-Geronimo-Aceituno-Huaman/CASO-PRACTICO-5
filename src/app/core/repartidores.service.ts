import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { API_CONFIG } from './api.config';
import { ApiResponse, Repartidor, RepartidorPayload } from './models';

/**
 * Módulo Repartidores — sec 2.4.6 del PDF.
 *   GET  /repartidores
 *   GET  /repartidores/{id}
 *   GET  /repartidores/disponibles
 *   POST /repartidores
 *   PUT  /repartidores/{id}        (DNI inmutable)
 *   (El PDF no incluye DELETE.)
 */
@Injectable({ providedIn: 'root' })
export class RepartidoresService {
  private http = inject(HttpClient);
  private base = `${API_CONFIG.baseUrl}/repartidores`;

  list(): Observable<Repartidor[]> {
    return this.http.get<ApiResponse<Repartidor[]>>(this.base).pipe(map((r) => r.data));
  }

  listDisponibles(): Observable<Repartidor[]> {
    return this.http.get<ApiResponse<Repartidor[]>>(`${this.base}/disponibles`).pipe(map((r) => r.data));
  }

  get(id: number): Observable<Repartidor> {
    return this.http.get<ApiResponse<Repartidor>>(`${this.base}/${id}`).pipe(map((r) => r.data));
  }

  create(payload: RepartidorPayload): Observable<Repartidor> {
    return this.http.post<ApiResponse<Repartidor>>(this.base, payload).pipe(map((r) => r.data));
  }

  update(id: number, payload: RepartidorPayload): Observable<Repartidor> {
    return this.http.put<ApiResponse<Repartidor>>(`${this.base}/${id}`, payload).pipe(map((r) => r.data));
  }
}
