import { RenderMode, ServerRoute } from '@angular/ssr';

export const serverRoutes: ServerRoute[] = [
  { path: 'login', renderMode: RenderMode.Client },
  { path: 'dashboard', renderMode: RenderMode.Client },
  { path: 'clientes', renderMode: RenderMode.Client },
  { path: 'productos', renderMode: RenderMode.Client },
  { path: 'repartidores', renderMode: RenderMode.Client },
  { path: 'pedidos', renderMode: RenderMode.Client },
  { path: '**', renderMode: RenderMode.Client },
];
