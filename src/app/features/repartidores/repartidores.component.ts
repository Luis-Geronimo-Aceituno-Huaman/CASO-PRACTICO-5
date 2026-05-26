import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RepartidoresService } from '../../core/repartidores.service';
import { PedidosService } from '../../core/pedidos.service';
import { Pedido, Repartidor, RepartidorPayload, TipoVehiculo } from '../../core/models';
import { ToastService } from '../../shared/toast.service';

type ModalKind = 'crear' | 'editar' | 'ficha' | null;
const VEHICULOS: TipoVehiculo[] = ['Moto', 'Furgoneta', 'Camión'];

interface FormErrors {
  dni?: string;
  nombres?: string;
  apellidos?: string;
  telefono?: string;
  vehiculo?: string;
  placa?: string;
}

@Component({
  selector: 'fd-repartidores',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './repartidores.component.html',
  styleUrl: './repartidores.component.css',
})
export class RepartidoresComponent implements OnInit {
  private svc = inject(RepartidoresService);
  private pedidosSvc = inject(PedidosService);
  private toast = inject(ToastService);

  readonly vehiculos = VEHICULOS;

  loading = signal(true);
  repartidores = signal<Repartidor[]>([]);

  modal = signal<ModalKind>(null);
  modalRep = signal<Repartidor | null>(null);

  form: RepartidorPayload & { dni: string } = {
    dni: '', nombres: '', apellidos: '', telefono: '', vehiculo: 'Moto', placa: '', estado: 'Disponible',
  };
  originalSnapshot = '';
  errors = signal<FormErrors>({});
  saving = signal(false);
  estadoWarning = signal(false);

  fichaPedidos = signal<Pedido[]>([]);
  fichaLoading = signal(false);
  totalEntregados = computed(() => this.fichaPedidos().filter((p) => p.estado === 'Entregado').length);
  totalCancelados = computed(() => this.fichaPedidos().filter((p) => p.estado === 'Cancelado').length);

  ngOnInit(): void { this.fetch(); }

  fetch(): void {
    this.loading.set(true);
    this.svc.list().subscribe({
      next: (items) => { this.repartidores.set(items); this.loading.set(false); },
      error: () => { this.loading.set(false); this.toast.error('No se pudieron cargar los repartidores.'); },
    });
  }

  openCrear(): void {
    this.form = { dni: '', nombres: '', apellidos: '', telefono: '', vehiculo: 'Moto', placa: '', estado: 'Disponible' };
    this.errors.set({});
    this.modal.set('crear');
  }

  openEditar(r: Repartidor): void {
    this.modalRep.set(r);
    this.form = {
      dni: r.dni, nombres: r.nombres, apellidos: r.apellidos, telefono: r.telefono,
      vehiculo: r.vehiculo, placa: r.placa, estado: r.estado,
    };
    this.originalSnapshot = JSON.stringify(this.form);
    this.errors.set({});
    this.estadoWarning.set(false);
    this.modal.set('editar');
  }

  openFicha(r: Repartidor): void {
    this.modalRep.set(r);
    this.modal.set('ficha');
    this.fichaLoading.set(true);
    this.pedidosSvc.listByRepartidor(r.id_repartidor).subscribe({
      next: (items) => { this.fichaPedidos.set(items.slice(0, 10)); this.fichaLoading.set(false); },
      error: () => { this.fichaLoading.set(false); },
    });
  }

  closeModal(): void {
    this.modal.set(null);
    this.modalRep.set(null);
    this.fichaPedidos.set([]);
  }

  onEstadoToggle(checked: boolean): void {
    this.form.estado = checked ? 'Disponible' : 'No disponible';
    this.estadoWarning.set(!checked && this.modalRep()?.estado === 'Disponible');
  }

  hasChanges(): boolean {
    return JSON.stringify(this.form) !== this.originalSnapshot;
  }

  validate(isEdit: boolean): boolean {
    const errs: FormErrors = {};
    if (!isEdit && !/^\d{8}$/.test(this.form.dni)) errs.dni = 'DNI debe tener 8 dígitos.';
    if (this.form.nombres.trim().length < 2) errs.nombres = 'Mínimo 2 caracteres.';
    if (this.form.apellidos.trim().length < 2) errs.apellidos = 'Mínimo 2 caracteres.';
    if (!/^\d{9}$/.test(this.form.telefono)) errs.telefono = 'Debe ser un número de 9 dígitos.';
    if (!this.form.vehiculo) errs.vehiculo = 'Selecciona un vehículo.';
    if (!/^[A-Z0-9]{3}-[A-Z0-9]{3}$/i.test(this.form.placa.trim())) errs.placa = 'Formato: ABC-123.';
    this.errors.set(errs);
    return Object.keys(errs).length === 0;
  }

  guardarCrear(): void {
    if (!this.validate(false)) return;
    this.saving.set(true);
    const payload: RepartidorPayload = {
      nombres: this.form.nombres.trim(),
      apellidos: this.form.apellidos.trim(),
      dni: this.form.dni,
      telefono: this.form.telefono,
      vehiculo: this.form.vehiculo,
      placa: this.form.placa.toUpperCase().trim(),
      estado: 'Disponible',
    };
    this.svc.create(payload).subscribe({
      next: (nuevo) => {
        this.repartidores.update((arr) => [nuevo, ...arr]);
        this.toast.success('Repartidor registrado correctamente');
        this.saving.set(false);
        this.closeModal();
      },
      error: () => { this.saving.set(false); this.toast.error('No se pudo registrar el repartidor.'); },
    });
  }

  guardarEditar(): void {
    if (!this.hasChanges() || !this.validate(true)) return;
    const r = this.modalRep();
    if (!r) return;
    this.saving.set(true);
    const payload: RepartidorPayload = {
      nombres: this.form.nombres.trim(),
      apellidos: this.form.apellidos.trim(),
      telefono: this.form.telefono,
      vehiculo: this.form.vehiculo,
      placa: this.form.placa.toUpperCase().trim(),
      estado: this.form.estado,
    };
    this.svc.update(r.id_repartidor, payload).subscribe({
      next: (actualizado) => {
        this.repartidores.update((arr) => arr.map((x) => (x.id_repartidor === actualizado.id_repartidor ? actualizado : x)));
        this.toast.success('Datos del repartidor actualizados');
        this.saving.set(false);
        this.closeModal();
      },
      error: () => { this.saving.set(false); this.toast.error('No se pudo actualizar el repartidor.'); },
    });
  }

  nombreCompleto(r: Repartidor | { nombres: string; apellidos: string }): string {
    return `${r.nombres} ${r.apellidos}`;
  }

  estadoClass(estado: string): string {
    return 'badge badge-' + estado.toLowerCase().replace(/\s+/g, '-');
  }

  formatFecha(iso: string): string {
    return new Date(iso).toLocaleDateString('es-PE');
  }
}
