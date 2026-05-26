import { HttpInterceptorFn, HttpResponse } from '@angular/common/http';
import { of, delay } from 'rxjs';
import { API_CONFIG } from './api.config';
import { mockStore } from './mock-data';
import {
  ApiResponse,
  Cliente,
  ClientePayload,
  EstadoPedido,
  HistorialEntry,
  LoginResponse,
  Pedido,
  PedidoPayload,
  Producto,
  ProductoPayload,
  Repartidor,
  RepartidorPayload,
} from './models';

/**
 * Intercepta llamadas a `${baseUrl}/*` y las resuelve contra `mockStore`
 * cuando `API_CONFIG.useMock === true`. Reproduce contratos del PDF
 * (sec 2.4 y 3.7): `success`, `mensaje`, `total`, `data`, códigos HTTP.
 */
export const mockApiInterceptor: HttpInterceptorFn = (req, next) => {
  if (!API_CONFIG.useMock || !req.url.startsWith(API_CONFIG.baseUrl)) {
    return next(req);
  }

  const path = req.url.substring(API_CONFIG.baseUrl.length);
  const method = req.method.toUpperCase();

  // ===== AUTH (sec 2.4.2 / 3.7.1) =====
  if (path === '/login' && method === 'POST') {
    const { username, password } = (req.body ?? {}) as { username?: string; password?: string };
    if (!username || !password || password.length < 4) {
      return of(new HttpResponse({
        status: 401,
        body: { success: false, error: 'UNAUTHORIZED', mensaje: 'Credenciales inválidas. Intenta nuevamente.' },
      })).pipe(delay(220));
    }
    const data: LoginResponse = {
      success: true,
      token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.' + btoa(username).replace(/=/g, ''),
      usuario: {
        id_usuario: 1,
        username,
        rol: 'Administrador',
      },
    };
    return ok(data);
  }
  if (path === '/logout' && method === 'POST') {
    return wrap({ logged_out: true }, 'Sesión cerrada correctamente');
  }

  // ===== CLIENTES (sec 2.4.3 / 3.7.2) =====
  if (path === '/clientes' && method === 'GET') {
    const search = (req.params.get('search') || '').toLowerCase();
    const items = search
      ? mockStore.clientes.filter(
          (c) => c.dni.includes(search) || `${c.nombres} ${c.apellidos}`.toLowerCase().includes(search),
        )
      : mockStore.clientes;
    return list(items);
  }
  const clienteIdMatch = path.match(/^\/clientes\/(\d+)$/);
  if (clienteIdMatch) {
    const id = Number(clienteIdMatch[1]);
    const idx = mockStore.clientes.findIndex((c) => c.id_cliente === id);
    if (idx === -1) return notFound('Cliente no encontrado');
    if (method === 'GET') return wrap(mockStore.clientes[idx]);
    if (method === 'PUT') {
      const payload = req.body as ClientePayload;
      // DNI inmutable
      mockStore.clientes[idx] = { ...mockStore.clientes[idx], ...payload, dni: mockStore.clientes[idx].dni };
      return wrap(mockStore.clientes[idx], 'Cliente actualizado correctamente');
    }
    if (method === 'DELETE') {
      const removed = mockStore.clientes.splice(idx, 1)[0];
      return wrap({ id_cliente: removed.id_cliente }, 'Cliente eliminado correctamente');
    }
  }
  if (path === '/clientes' && method === 'POST') {
    const payload = req.body as ClientePayload;
    if (mockStore.clientes.some((c) => c.dni === payload.dni)) {
      return badRequest('DNI_DUPLICATE', 'El DNI ya está registrado.');
    }
    const nuevo: Cliente = {
      id_cliente: mockStore.nextClienteId++,
      nombres: payload.nombres,
      apellidos: payload.apellidos,
      dni: payload.dni!,
      telefono: payload.telefono,
      email: payload.email,
      direccion: payload.direccion,
      ciudad: payload.ciudad,
      fecha_registro: new Date().toISOString(),
    };
    mockStore.clientes.unshift(nuevo);
    return created(nuevo, 'Cliente registrado correctamente');
  }

  // ===== PRODUCTOS (sec 2.4.4) =====
  if (path === '/productos' && method === 'GET') {
    const search = (req.params.get('search') || '').toLowerCase();
    const categoria = (req.params.get('categoria') || '').toLowerCase();
    let items = mockStore.productos.slice();
    if (search) items = items.filter((p) => p.nombre.toLowerCase().includes(search));
    if (categoria) items = items.filter((p) => p.categoria.toLowerCase() === categoria);
    return list(items);
  }
  if (path === '/productos' && method === 'POST') {
    const payload = req.body as ProductoPayload;
    const nuevo: Producto = {
      id_producto: mockStore.nextProductoId++,
      nombre: payload.nombre,
      descripcion: payload.descripcion,
      precio: payload.precio,
      stock: payload.stock,
      categoria: payload.categoria,
    };
    mockStore.productos.unshift(nuevo);
    return created(nuevo, 'Producto registrado correctamente');
  }
  const productoIdMatch = path.match(/^\/productos\/(\d+)$/);
  if (productoIdMatch) {
    const id = Number(productoIdMatch[1]);
    const idx = mockStore.productos.findIndex((p) => p.id_producto === id);
    if (idx === -1) return notFound('Producto no encontrado');
    if (method === 'GET') return wrap(mockStore.productos[idx]);
    if (method === 'PUT') {
      const payload = req.body as ProductoPayload;
      mockStore.productos[idx] = { ...mockStore.productos[idx], ...payload, id_producto: id };
      return wrap(mockStore.productos[idx], 'Producto actualizado correctamente');
    }
    if (method === 'DELETE') {
      const removed = mockStore.productos.splice(idx, 1)[0];
      return wrap({ id_producto: removed.id_producto }, 'Producto eliminado correctamente');
    }
  }

  // ===== REPARTIDORES (sec 2.4.6) =====
  if (path === '/repartidores/disponibles' && method === 'GET') {
    return list(mockStore.repartidores.filter((r) => r.estado === 'Disponible'));
  }
  if (path === '/repartidores' && method === 'GET') {
    return list(mockStore.repartidores);
  }
  if (path === '/repartidores' && method === 'POST') {
    const payload = req.body as RepartidorPayload;
    const nuevo: Repartidor = {
      id_repartidor: mockStore.nextRepartidorId++,
      nombres: payload.nombres,
      apellidos: payload.apellidos,
      dni: payload.dni!,
      telefono: payload.telefono,
      vehiculo: payload.vehiculo,
      placa: payload.placa,
      estado: payload.estado ?? 'Disponible',
    };
    mockStore.repartidores.unshift(nuevo);
    return created(nuevo, 'Repartidor registrado correctamente');
  }
  const repIdMatch = path.match(/^\/repartidores\/(\d+)$/);
  if (repIdMatch) {
    const id = Number(repIdMatch[1]);
    const idx = mockStore.repartidores.findIndex((r) => r.id_repartidor === id);
    if (idx === -1) return notFound('Repartidor no encontrado');
    if (method === 'GET') return wrap(mockStore.repartidores[idx]);
    if (method === 'PUT') {
      const payload = req.body as RepartidorPayload;
      mockStore.repartidores[idx] = { ...mockStore.repartidores[idx], ...payload, dni: mockStore.repartidores[idx].dni };
      return wrap(mockStore.repartidores[idx], 'Repartidor actualizado correctamente');
    }
  }

  // ===== PEDIDOS (sec 2.4.5 / 3.7.3-3.7.6) =====
  const pedidoRepMatch = path.match(/^\/pedidos\/repartidor\/(\d+)$/);
  if (pedidoRepMatch && method === 'GET') {
    const repId = Number(pedidoRepMatch[1]);
    const items = mockStore.pedidos
      .filter((p) => p.id_repartidor === repId)
      .map((p) => denormalizePedido(p, /*compact*/ true));
    return list(items);
  }
  if (path === '/pedidos' && method === 'GET') {
    const estado = req.params.get('estado') as EstadoPedido | null;
    let items = mockStore.pedidos.slice();
    if (estado) items = items.filter((p) => p.estado === estado);
    const denorm = items.map((p) => denormalizePedido(p, /*compact*/ true));
    return list(denorm);
  }
  if (path === '/pedidos' && method === 'POST') {
    const payload = req.body as PedidoPayload;
    const cliente = mockStore.clientes.find((c) => c.id_cliente === payload.id_cliente);
    if (!cliente) return badRequest('CLIENTE_NOT_FOUND', 'Cliente no existe.');
    const id_pedido = mockStore.nextPedidoId++;
    const productos = payload.productos.map((d, i) => {
      const prod = mockStore.productos.find((x) => x.id_producto === d.id_producto);
      const precio = prod?.precio ?? 0;
      return {
        id_detalle: i + 1,
        id_pedido,
        id_producto: d.id_producto,
        nombre: prod?.nombre ?? 'Producto',
        cantidad: d.cantidad,
        precio_unitario: precio,
        subtotal: precio * d.cantidad,
      };
    });
    const total = productos.reduce((s, p) => s + p.subtotal, 0);
    const nuevo: Pedido = {
      id_pedido,
      id_cliente: cliente.id_cliente,
      id_repartidor: null,
      fecha_pedido: new Date().toISOString(),
      fecha_entrega: null,
      direccion_entrega: payload.direccion_entrega,
      estado: 'Pendiente',
      total,
      observaciones: payload.observaciones,
      productos,
    };
    mockStore.pedidos.unshift(nuevo);
    pushHistorial(id_pedido, null, 'Pendiente');
    // PDF 3.7.4 — devuelve subset
    return created(
      { id_pedido, estado: nuevo.estado, total: nuevo.total, fecha_pedido: nuevo.fecha_pedido },
      'Pedido registrado correctamente',
    );
  }
  const pedidoEstadoMatch = path.match(/^\/pedidos\/(\d+)\/estado$/);
  if (pedidoEstadoMatch && method === 'PATCH') {
    const id = Number(pedidoEstadoMatch[1]);
    const pedido = mockStore.pedidos.find((p) => p.id_pedido === id);
    if (!pedido) return notFound('Pedido no encontrado');
    const body = req.body as { estado: EstadoPedido; observacion?: string };
    const estadoAnterior = pedido.estado;
    pedido.estado = body.estado;
    if (body.observacion) pedido.observaciones = body.observacion;
    if (body.estado === 'Entregado') {
      pedido.fecha_entrega = new Date().toISOString();
      if (pedido.id_repartidor != null) {
        const r = mockStore.repartidores.find((x) => x.id_repartidor === pedido.id_repartidor);
        if (r) r.estado = 'Disponible';
      }
    }
    pushHistorial(id, estadoAnterior, body.estado, body.observacion);
    // PDF 3.7.5 — devuelve subset
    return wrap(
      { id_pedido: id, estado_anterior: estadoAnterior, estado_nuevo: body.estado, fecha_cambio: new Date().toISOString() },
      'Estado actualizado correctamente',
    );
  }
  const pedidoAsignarMatch = path.match(/^\/pedidos\/(\d+)\/asignar$/);
  if (pedidoAsignarMatch && method === 'PUT') {
    const id = Number(pedidoAsignarMatch[1]);
    const pedido = mockStore.pedidos.find((p) => p.id_pedido === id);
    if (!pedido) return notFound('Pedido no encontrado');
    const body = req.body as { id_repartidor: number };
    const rep = mockStore.repartidores.find((r) => r.id_repartidor === body.id_repartidor);
    if (!rep) return badRequest('REPARTIDOR_NOT_FOUND', 'Repartidor no existe.');
    if (rep.estado !== 'Disponible') return badRequest('REPARTIDOR_NOT_AVAILABLE', 'Repartidor no disponible.');
    pedido.id_repartidor = rep.id_repartidor;
    pedido.estado = 'En ruta';
    rep.estado = 'No disponible';
    pushHistorial(id, 'Pendiente', 'En ruta');
    // PDF 3.7.6 — devuelve subset
    return wrap(
      { id_pedido: id, repartidor: `${rep.nombres} ${rep.apellidos}`, estado: pedido.estado },
      'Repartidor asignado correctamente',
    );
  }
  const pedidoIdMatch = path.match(/^\/pedidos\/(\d+)$/);
  if (pedidoIdMatch) {
    const id = Number(pedidoIdMatch[1]);
    const idx = mockStore.pedidos.findIndex((p) => p.id_pedido === id);
    if (idx === -1) return notFound('Pedido no encontrado');
    const p = mockStore.pedidos[idx];
    if (method === 'GET') return wrap(denormalizePedido(p, /*compact*/ false));
    if (method === 'PUT') {
      const payload = req.body as PedidoPayload;
      p.direccion_entrega = payload.direccion_entrega;
      p.observaciones = payload.observaciones;
      // (No regeneramos detalle aquí en el mock para simplicidad.)
      return wrap(denormalizePedido(p, false), 'Pedido actualizado correctamente');
    }
    if (method === 'DELETE') {
      p.estado = 'Cancelado';
      pushHistorial(id, p.estado, 'Cancelado');
      return wrap({ id_pedido: id, estado: 'Cancelado' }, 'Pedido cancelado correctamente');
    }
  }

  // ===== HISTORIAL (sec 2.4.7) =====
  const histPedidoMatch = path.match(/^\/historial\/pedido\/(\d+)$/);
  if (histPedidoMatch && method === 'GET') {
    const id = Number(histPedidoMatch[1]);
    return wrap({ id_pedido: id, historial: mockStore.historial[id] ?? [] });
  }
  const histRepMatch = path.match(/^\/historial\/repartidor\/(\d+)$/);
  if (histRepMatch && method === 'GET') {
    const repId = Number(histRepMatch[1]);
    const items = mockStore.pedidos
      .filter((p) => p.id_repartidor === repId && (p.estado === 'Entregado' || p.estado === 'Cancelado'))
      .map((p) => denormalizePedido(p, true));
    return list(items);
  }

  return next(req);
};

/* ====== helpers ====== */

function pushHistorial(id_pedido: number, anterior: EstadoPedido | null, nuevo: EstadoPedido, observacion?: string): void {
  const arr = mockStore.historial[id_pedido] ?? (mockStore.historial[id_pedido] = []);
  const entry: HistorialEntry = {
    id_historial: mockStore.nextHistorialId++,
    id_pedido,
    estado_anterior: anterior,
    estado_nuevo: nuevo,
    fecha_cambio: new Date().toISOString(),
    observacion,
  };
  arr.push(entry);
}

function denormalizePedido(p: Pedido, compact: boolean) {
  const base = {
    id_pedido: p.id_pedido,
    id_cliente: p.id_cliente,
    id_repartidor: p.id_repartidor,
    cliente: mockStore.nombreCompletoCliente(p.id_cliente),
    repartidor: mockStore.nombreRepartidor(p.id_repartidor),
    dni_cliente: mockStore.dniCliente(p.id_cliente),
    fecha_pedido: p.fecha_pedido,
    direccion_entrega: p.direccion_entrega,
    estado: p.estado,
    total: p.total,
  };
  if (compact) return base;
  return {
    ...base,
    fecha_entrega: p.fecha_entrega ?? null,
    observaciones: p.observaciones ?? null,
    productos: p.productos ?? [],
  };
}

function ok<T>(data: T) {
  return of(new HttpResponse({ status: 200, body: data as unknown as object })).pipe(delay(220));
}

function wrap<T>(data: T, mensaje = 'Operación realizada correctamente') {
  const body: ApiResponse<T> = { success: true, mensaje, data };
  return of(new HttpResponse({ status: 200, body })).pipe(delay(220));
}

function list<T>(items: T[]) {
  const body: ApiResponse<T[]> = { success: true, total: items.length, data: items };
  return of(new HttpResponse({ status: 200, body })).pipe(delay(220));
}

function created<T>(data: T, mensaje: string) {
  const body: ApiResponse<T> = { success: true, mensaje, data };
  return of(new HttpResponse({ status: 201, body })).pipe(delay(220));
}

function notFound(mensaje = 'Recurso no encontrado') {
  return of(new HttpResponse({
    status: 404,
    body: { success: false, error: 'NOT_FOUND', mensaje },
  })).pipe(delay(220));
}

function badRequest(code: string, mensaje: string) {
  return of(new HttpResponse({
    status: 400,
    body: { success: false, error: code, mensaje },
  })).pipe(delay(220));
}
