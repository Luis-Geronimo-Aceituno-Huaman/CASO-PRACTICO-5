/**
 * Modelos de dominio — alineados al PDF del Caso Práctico 5 (Grupo 3).
 * Secciones de referencia:
 *   2.3 Modelo entidad-relación
 *   2.4 Diseño de endpoints REST
 *   3.7 Ejemplos de endpoints REST
 */

export type Rol = 'Administrador' | 'Repartidor';

export type EstadoPedido = 'Pendiente' | 'En ruta' | 'Entregado' | 'Cancelado';
export type EstadoRepartidor = 'Disponible' | 'No disponible';
export type TipoVehiculo = 'Moto' | 'Furgoneta' | 'Camión';

/** Envoltura estándar de la API. Lista cuando `total` está presente. */
export interface ApiResponse<T> {
  success: boolean;
  mensaje?: string;
  data: T;
  total?: number;
}

export interface ApiError {
  success: false;
  error: string;
  mensaje: string;
}

/* ============================================================
   Autenticación — sec 2.4.2 y 3.7.1
   ============================================================ */
export interface LoginRequest {
  username: string;
  password: string;
}

export interface UsuarioSesion {
  id_usuario: number;
  username: string;
  rol: Rol;
  id_repartidor?: number;
}

export interface LoginResponse {
  success: boolean;
  token: string;
  usuario: UsuarioSesion;
}

/* ============================================================
   Cliente — sec 2.3 (ER) + 2.4.3 + 3.7.2
   ============================================================ */
export interface Cliente {
  id_cliente: number;
  nombres: string;
  apellidos: string;
  dni: string;
  telefono: string;
  email: string;
  direccion: string;
  ciudad: string;
  fecha_registro?: string;
}

export interface ClientePayload {
  nombres: string;
  apellidos: string;
  dni?: string;
  telefono: string;
  email: string;
  direccion: string;
  ciudad: string;
}

/* ============================================================
   Producto — sec 2.3 (ER) + 2.4.4
   Solo los 6 campos del ER. (No se incluye SKU/imagen porque
   el PDF no los define en su diseño.)
   ============================================================ */
export interface Producto {
  id_producto: number;
  nombre: string;
  descripcion: string;
  precio: number;
  stock: number;
  categoria: string;
}

export interface ProductoPayload {
  nombre: string;
  descripcion: string;
  precio: number;
  stock: number;
  categoria: string;
}

/* ============================================================
   Repartidor — sec 2.3 (ER) + 2.4.6
   ============================================================ */
export interface Repartidor {
  id_repartidor: number;
  nombres: string;
  apellidos: string;
  dni: string;
  telefono: string;
  vehiculo: TipoVehiculo;
  placa: string;
  estado: EstadoRepartidor;
}

export interface RepartidorPayload {
  nombres: string;
  apellidos: string;
  dni?: string;
  telefono: string;
  vehiculo: TipoVehiculo;
  placa: string;
  estado: EstadoRepartidor;
}

/* ============================================================
   Detalle_Pedido — sec 2.3
   ============================================================ */
export interface DetallePedido {
  id_detalle?: number;
  id_pedido?: number;
  id_producto: number;
  nombre?: string;            // nombre del producto (denormalizado para UI)
  cantidad: number;
  precio_unitario: number;
  subtotal: number;
}

/* ============================================================
   Pedido — sec 2.3 + 2.4.5 + 3.7.3/3.7.4/3.7.7
   ============================================================ */
export interface Pedido {
  id_pedido: number;
  id_cliente: number;
  id_repartidor: number | null;

  /** Composición legible para listados (sec 3.7.3): nombre completo del cliente. */
  cliente?: string;
  /** "Pendiente de asignar" o nombre del repartidor (sec 3.7.3). */
  repartidor?: string;

  fecha_pedido: string;
  fecha_entrega?: string | null;
  direccion_entrega: string;
  estado: EstadoPedido;
  total: number;
  observaciones?: string;

  /** Solo en el detalle: GET /pedidos/{id}. */
  productos?: DetallePedido[];
  dni_cliente?: string;
}

export interface PedidoPayload {
  id_cliente: number;
  direccion_entrega: string;
  productos: { id_producto: number; cantidad: number }[];
  observaciones?: string;
}

/* ============================================================
   Historial — sec 2.3 + 2.4.7 + 3.7.5
   ============================================================ */
export interface HistorialEntry {
  id_historial?: number;
  id_pedido: number;
  estado_anterior: EstadoPedido | null;
  estado_nuevo: EstadoPedido;
  fecha_cambio: string;
  observacion?: string;
}
