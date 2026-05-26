import {
  Cliente,
  HistorialEntry,
  Pedido,
  Producto,
  Repartidor,
} from './models';

/**
 * Almacén in-memory alineado al ER del PDF (sec 2.3).
 * Persiste durante la sesión del navegador.
 */
class MockStore {
  clientes: Cliente[] = [
    { id_cliente: 1, nombres: 'María', apellidos: 'Gonzales Pérez', dni: '74859612', telefono: '987654321', email: 'maria.gonzales@gmail.com', direccion: 'Av. Javier Prado 1234', ciudad: 'Lima', fecha_registro: '2026-05-20T10:00:00' },
    { id_cliente: 2, nombres: 'Carlos', apellidos: 'Mendoza Ruiz', dni: '87654321', telefono: '954321876', email: 'carlos.m@empresa.com', direccion: 'Jr. Cusco 145', ciudad: 'Arequipa', fecha_registro: '2026-05-21T11:30:00' },
    { id_cliente: 3, nombres: 'Ana', apellidos: 'Salinas Vega', dni: '45612378', telefono: '976543210', email: 'ana.salinas@gmail.com', direccion: 'Av. Brasil 1280', ciudad: 'Lima', fecha_registro: '2026-05-22T09:15:00' },
    { id_cliente: 4, nombres: 'José', apellidos: 'Quispe Huamán', dni: '23456789', telefono: '912345678', email: 'jose.q@hotmail.com', direccion: 'Calle Real 87', ciudad: 'Trujillo', fecha_registro: '2026-05-23T16:00:00' },
    { id_cliente: 5, nombres: 'Lucía', apellidos: 'Ramos Vega', dni: '34567890', telefono: '998877665', email: 'lucia.ramos@gmail.com', direccion: 'Av. Universitaria 500', ciudad: 'Lima', fecha_registro: '2026-05-24T14:45:00' },
  ];

  repartidores: Repartidor[] = [
    { id_repartidor: 1, nombres: 'Luis', apellidos: 'Quispe Mamani', dni: '45678901', telefono: '912345678', vehiculo: 'Moto', placa: 'ABC-123', estado: 'Disponible' },
    { id_repartidor: 2, nombres: 'Pedro', apellidos: 'Sánchez Loayza', dni: '56789012', telefono: '923456789', vehiculo: 'Furgoneta', placa: 'XYZ-456', estado: 'No disponible' },
    { id_repartidor: 3, nombres: 'Diego', apellidos: 'Flores Cárdenas', dni: '67890123', telefono: '934567890', vehiculo: 'Moto', placa: 'JKL-789', estado: 'Disponible' },
    { id_repartidor: 4, nombres: 'Rosa', apellidos: 'Vargas Núñez', dni: '78901234', telefono: '945678901', vehiculo: 'Camión', placa: 'MNO-321', estado: 'Disponible' },
    { id_repartidor: 5, nombres: 'Juan', apellidos: 'Pérez Castillo', dni: '12349876', telefono: '987001122', vehiculo: 'Moto', placa: 'JPC-505', estado: 'No disponible' },
  ];

  productos: Producto[] = [
    { id_producto: 1, nombre: 'Laptop HP Pavilion 15', descripcion: 'Intel Core i5, 8GB RAM, 512GB SSD', precio: 2499.0, stock: 15, categoria: 'Laptops' },
    { id_producto: 2, nombre: 'Mouse Logitech M170', descripcion: 'Mouse inalámbrico USB', precio: 49.9, stock: 120, categoria: 'Accesorios' },
    { id_producto: 3, nombre: 'Teclado Mecánico Redragon K552', descripcion: 'Switches azules, retroiluminación RGB', precio: 189.0, stock: 35, categoria: 'Accesorios' },
    { id_producto: 4, nombre: 'Monitor Samsung 24" FHD', descripcion: 'Panel IPS 75Hz, HDMI + VGA', precio: 749.0, stock: 22, categoria: 'Monitores' },
    { id_producto: 5, nombre: 'Audífonos JBL Tune 510BT', descripcion: 'Bluetooth 5.0, 40h batería', precio: 199.9, stock: 0, categoria: 'Audio' },
    { id_producto: 6, nombre: 'Webcam Logitech C920', descripcion: 'Full HD 1080p, micrófono integrado', precio: 329.0, stock: 8, categoria: 'Accesorios' },
    { id_producto: 7, nombre: 'SSD Kingston 480GB', descripcion: 'SATA III, lectura 500MB/s', precio: 169.0, stock: 60, categoria: 'Almacenamiento' },
  ];

  pedidos: Pedido[] = [
    {
      id_pedido: 101, id_cliente: 1, id_repartidor: 2,
      fecha_pedido: '2026-05-26T10:15:00', fecha_entrega: null,
      direccion_entrega: 'Av. Javier Prado 1234, Lima',
      estado: 'En ruta', total: 1250.0,
      observaciones: 'Llamar antes de llegar',
      productos: [
        { id_detalle: 1, id_pedido: 101, id_producto: 1, nombre: 'Laptop HP Pavilion 15', cantidad: 1, precio_unitario: 2499.0, subtotal: 2499.0 },
      ],
    },
    {
      id_pedido: 102, id_cliente: 2, id_repartidor: null,
      fecha_pedido: '2026-05-26T11:00:00', fecha_entrega: null,
      direccion_entrega: 'Jr. Cusco 145, Arequipa',
      estado: 'Pendiente', total: 480.5,
      productos: [
        { id_detalle: 2, id_pedido: 102, id_producto: 2, nombre: 'Mouse Logitech M170', cantidad: 2, precio_unitario: 49.9, subtotal: 99.8 },
        { id_detalle: 3, id_pedido: 102, id_producto: 3, nombre: 'Teclado Mecánico Redragon K552', cantidad: 1, precio_unitario: 189.0, subtotal: 189.0 },
      ],
    },
    {
      id_pedido: 103, id_cliente: 3, id_repartidor: 1,
      fecha_pedido: '2026-05-26T10:30:00', fecha_entrega: '2026-05-26T11:40:00',
      direccion_entrega: 'Av. Brasil 1280, Lima',
      estado: 'Entregado', total: 189.0,
      observaciones: 'Entregado al portero',
      productos: [
        { id_detalle: 4, id_pedido: 103, id_producto: 3, nombre: 'Teclado Mecánico Redragon K552', cantidad: 1, precio_unitario: 189.0, subtotal: 189.0 },
      ],
    },
    {
      id_pedido: 104, id_cliente: 4, id_repartidor: null,
      fecha_pedido: '2026-05-26T11:00:00', fecha_entrega: null,
      direccion_entrega: 'Calle Real 87, Trujillo',
      estado: 'Pendiente', total: 49.9,
      productos: [
        { id_detalle: 5, id_pedido: 104, id_producto: 2, nombre: 'Mouse Logitech M170', cantidad: 1, precio_unitario: 49.9, subtotal: 49.9 },
      ],
    },
    {
      id_pedido: 105, id_cliente: 5, id_repartidor: 3,
      fecha_pedido: '2026-05-26T07:45:00', fecha_entrega: null,
      direccion_entrega: 'Av. Universitaria 500, Lima',
      estado: 'Cancelado', total: 2499.0,
      observaciones: 'Cliente canceló por teléfono',
      productos: [
        { id_detalle: 6, id_pedido: 105, id_producto: 1, nombre: 'Laptop HP Pavilion 15', cantidad: 1, precio_unitario: 2499.0, subtotal: 2499.0 },
      ],
    },
  ];

  historial: Record<number, HistorialEntry[]> = {
    101: [
      { id_historial: 1, id_pedido: 101, estado_anterior: null, estado_nuevo: 'Pendiente', fecha_cambio: '2026-05-26T10:15:00' },
      { id_historial: 2, id_pedido: 101, estado_anterior: 'Pendiente', estado_nuevo: 'En ruta', fecha_cambio: '2026-05-26T11:30:00' },
    ],
    102: [
      { id_historial: 3, id_pedido: 102, estado_anterior: null, estado_nuevo: 'Pendiente', fecha_cambio: '2026-05-26T11:00:00' },
    ],
    103: [
      { id_historial: 4, id_pedido: 103, estado_anterior: null, estado_nuevo: 'Pendiente', fecha_cambio: '2026-05-26T10:00:00' },
      { id_historial: 5, id_pedido: 103, estado_anterior: 'Pendiente', estado_nuevo: 'En ruta', fecha_cambio: '2026-05-26T10:30:00' },
      { id_historial: 6, id_pedido: 103, estado_anterior: 'En ruta', estado_nuevo: 'Entregado', fecha_cambio: '2026-05-26T11:40:00', observacion: 'Entregado al portero' },
    ],
  };

  // Contadores
  nextClienteId = 6;
  nextRepartidorId = 6;
  nextPedidoId = 106;
  nextProductoId = 8;
  nextHistorialId = 7;

  // Helpers
  nombreCompletoCliente(id: number): string {
    const c = this.clientes.find((x) => x.id_cliente === id);
    return c ? `${c.nombres} ${c.apellidos}` : 'Cliente';
  }
  nombreRepartidor(id: number | null): string {
    if (id == null) return 'Pendiente de asignar';
    const r = this.repartidores.find((x) => x.id_repartidor === id);
    return r ? `${r.nombres} ${r.apellidos}` : 'Repartidor';
  }
  dniCliente(id: number): string {
    return this.clientes.find((x) => x.id_cliente === id)?.dni ?? '';
  }
}

export const mockStore = new MockStore();
