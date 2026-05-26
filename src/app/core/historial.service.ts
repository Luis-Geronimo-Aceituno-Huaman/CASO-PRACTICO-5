import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { API_CONFIG } from './api.config';
import { ApiResponse, HistorialEntry, Pedido } from './models';

/**
 * Módulo Historial — sec 2.4.7 del PDF.
 *   GET /historial/pedido/{id}
 *   GET /historial/repartidor/{id}
 */
@Injectable({ providedIn: 'root' })
export class HistorialService {
  private http = inject(HttpClient);
  private base = `${API_CONFIG.baseUrl}/historial`;

  porPedido(id: number): Observable<{ id_pedido: number; historial: HistorialEntry[] }> {
    return this.http
      .get<ApiResponse<{ id_pedido: number; historial: HistorialEntry[] }>>(`${this.base}/pedido/${id}`)
      .pipe(map((r) => r.data));
  }

  porRepartidor(id: number): Observable<Pedido[]> {
    return this.http
      .get<ApiResponse<Pedido[]>>(`${this.base}/repartidor/${id}`)
      .pipe(map((r) => r.data));
  }
}
