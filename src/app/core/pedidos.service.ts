import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { API_CONFIG } from './api.config';
import { ApiResponse, EstadoPedido, Pedido, PedidoPayload } from './models';

/**
 * Módulo Pedidos — sec 2.4.5 / 3.7.3-3.7.7 del PDF.
 *   GET   /pedidos                       (?estado=)
 *   GET   /pedidos/{id}
 *   GET   /pedidos/repartidor/{id}
 *   POST  /pedidos
 *   PUT   /pedidos/{id}
 *   PATCH /pedidos/{id}/estado           { estado, observacion? }
 *   PUT   /pedidos/{id}/asignar          { id_repartidor }
 *   DELETE /pedidos/{id}
 */
@Injectable({ providedIn: 'root' })
export class PedidosService {
  private http = inject(HttpClient);
  private base = `${API_CONFIG.baseUrl}/pedidos`;

  list(filters: { estado?: EstadoPedido } = {}): Observable<Pedido[]> {
    let params = new HttpParams();
    if (filters.estado) params = params.set('estado', filters.estado);
    return this.http.get<ApiResponse<Pedido[]>>(this.base, { params }).pipe(map((r) => r.data));
  }

  get(id: number): Observable<Pedido> {
    return this.http.get<ApiResponse<Pedido>>(`${this.base}/${id}`).pipe(map((r) => r.data));
  }

  listByRepartidor(id_repartidor: number): Observable<Pedido[]> {
    return this.http
      .get<ApiResponse<Pedido[]>>(`${this.base}/repartidor/${id_repartidor}`)
      .pipe(map((r) => r.data));
  }

  create(payload: PedidoPayload): Observable<{ id_pedido: number; estado: EstadoPedido; total: number; fecha_pedido: string }> {
    return this.http
      .post<ApiResponse<{ id_pedido: number; estado: EstadoPedido; total: number; fecha_pedido: string }>>(this.base, payload)
      .pipe(map((r) => r.data));
  }

  cambiarEstado(
    id: number,
    estado: EstadoPedido,
    observacion?: string,
  ): Observable<{ id_pedido: number; estado_anterior: EstadoPedido; estado_nuevo: EstadoPedido; fecha_cambio: string }> {
    return this.http
      .patch<ApiResponse<{ id_pedido: number; estado_anterior: EstadoPedido; estado_nuevo: EstadoPedido; fecha_cambio: string }>>(
        `${this.base}/${id}/estado`,
        { estado, observacion },
      )
      .pipe(map((r) => r.data));
  }

  asignarRepartidor(id: number, id_repartidor: number): Observable<{ id_pedido: number; repartidor: string; estado: EstadoPedido }> {
    return this.http
      .put<ApiResponse<{ id_pedido: number; repartidor: string; estado: EstadoPedido }>>(`${this.base}/${id}/asignar`, { id_repartidor })
      .pipe(map((r) => r.data));
  }

  cancelar(id: number): Observable<unknown> {
    return this.http.delete<ApiResponse<unknown>>(`${this.base}/${id}`).pipe(map((r) => r.data));
  }
}
