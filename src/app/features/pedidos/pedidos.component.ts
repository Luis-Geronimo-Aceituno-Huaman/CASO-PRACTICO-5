import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { PedidosService } from '../../core/pedidos.service';
import { RepartidoresService } from '../../core/repartidores.service';
import { EstadoPedido, Pedido, Repartidor } from '../../core/models';
import { ToastService } from '../../shared/toast.service';

type Filtro = 'todos' | EstadoPedido;
type ModalKind = 'detalle' | 'asignar' | null;

const FILTROS: { value: Filtro; label: string }[] = [
  { value: 'todos', label: 'Todos' },
  { value: 'Pendiente', label: 'Pendiente' },
  { value: 'En ruta', label: 'En Ruta' },
  { value: 'Entregado', label: 'Entregado' },
  { value: 'Cancelado', label: 'Cancelado' },
];

@Component({
  selector: 'fd-pedidos',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './pedidos.component.html',
  styleUrl: './pedidos.component.css',
})
export class PedidosComponent implements OnInit {
  private svc = inject(PedidosService);
  private repsSvc = inject(RepartidoresService);
  private toast = inject(ToastService);

  readonly filtros = FILTROS;

  loading = signal(true);
  pedidos = signal<Pedido[]>([]);
  filtro = signal<Filtro>('todos');

  filtered = computed(() => {
    const f = this.filtro();
    if (f === 'todos') return this.pedidos();
    return this.pedidos().filter((p) => p.estado === f);
  });

  modal = signal<ModalKind>(null);
  modalPedido = signal<Pedido | null>(null);
  modalLoadingDetail = signal(false);

  disponibles = signal<Repartidor[]>([]);
  selectedRepId = signal<number | null>(null);
  loadingDisponibles = signal(false);
  asignando = signal(false);

  ngOnInit(): void { this.fetch(); }

  fetch(): void {
    this.loading.set(true);
    this.svc.list().subscribe({
      next: (items) => { this.pedidos.set(items); this.loading.set(false); },
      error: () => { this.loading.set(false); this.toast.error('No se pudieron cargar los pedidos.'); },
    });
  }

  setFiltro(f: Filtro): void { this.filtro.set(f); }

  openDetalle(p: Pedido): void {
    this.modalPedido.set(p);
    this.modal.set('detalle');
    // GET /pedidos/{id} para traer detalle completo (productos, observaciones, etc.)
    this.modalLoadingDetail.set(true);
    this.svc.get(p.id_pedido).subscribe({
      next: (full) => { this.modalPedido.set(full); this.modalLoadingDetail.set(false); },
      error: () => this.modalLoadingDetail.set(false),
    });
  }

  openAsignar(p: Pedido): void {
    this.modalPedido.set(p);
    this.selectedRepId.set(null);
    this.modal.set('asignar');
    this.loadingDisponibles.set(true);
    this.repsSvc.listDisponibles().subscribe({
      next: (items) => { this.disponibles.set(items); this.loadingDisponibles.set(false); },
      error: () => { this.loadingDisponibles.set(false); },
    });
  }

  closeModal(): void {
    this.modal.set(null);
    this.modalPedido.set(null);
    this.disponibles.set([]);
    this.selectedRepId.set(null);
  }

  confirmarAsignacion(): void {
    const p = this.modalPedido();
    const repId = this.selectedRepId();
    if (!p || !repId) return;
    this.asignando.set(true);
    this.svc.asignarRepartidor(p.id_pedido, repId).subscribe({
      next: (res) => {
        this.pedidos.update((arr) =>
          arr.map((x) => (x.id_pedido === p.id_pedido
            ? { ...x, estado: res.estado, repartidor: res.repartidor, id_repartidor: repId }
            : x)),
        );
        this.toast.success('Repartidor asignado. Pedido en ruta.');
        this.asignando.set(false);
        this.closeModal();
      },
      error: () => { this.asignando.set(false); this.toast.error('No se pudo asignar el repartidor.'); },
    });
  }

  estadoClass(e: EstadoPedido): string {
    return 'badge badge-' + e.toLowerCase().replace(/\s+/g, '-');
  }
  formatFecha(iso: string): string {
    return new Date(iso).toLocaleDateString('es-PE');
  }

  nombreCompleto(r: Repartidor): string {
    return `${r.nombres} ${r.apellidos}`;
  }
}
