import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ClientesService } from '../../core/clientes.service';
import { PedidosService } from '../../core/pedidos.service';
import { Cliente, ClientePayload, Pedido } from '../../core/models';
import { ToastService } from '../../shared/toast.service';

const CIUDADES = ['Lima', 'Arequipa', 'Trujillo', 'Cusco', 'Piura', 'Chiclayo'];

type ModalKind = 'crear' | 'editar' | 'historial' | null;

interface FormErrors {
  dni?: string;
  nombres?: string;
  apellidos?: string;
  telefono?: string;
  email?: string;
  direccion?: string;
  ciudad?: string;
}

@Component({
  selector: 'fd-clientes',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './clientes.component.html',
  styleUrl: './clientes.component.css',
})
export class ClientesComponent implements OnInit {
  private svc = inject(ClientesService);
  private pedidosSvc = inject(PedidosService);
  private toast = inject(ToastService);

  readonly ciudades = CIUDADES;

  loading = signal(true);
  clientes = signal<Cliente[]>([]);
  search = signal('');
  filtered = computed(() => {
    const q = this.search().toLowerCase().trim();
    if (!q) return this.clientes();
    return this.clientes().filter(
      (c) => c.dni.includes(q) || `${c.nombres} ${c.apellidos}`.toLowerCase().includes(q),
    );
  });

  modal = signal<ModalKind>(null);
  modalCliente = signal<Cliente | null>(null);

  form: ClientePayload & { dni: string } = {
    dni: '', nombres: '', apellidos: '', telefono: '', email: '', direccion: '', ciudad: '',
  };
  originalSnapshot = '';
  errors = signal<FormErrors>({});
  saving = signal(false);

  historial = signal<Pedido[]>([]);
  historialLoading = signal(false);

  ngOnInit(): void { this.fetch(); }

  fetch(): void {
    this.loading.set(true);
    this.svc.list().subscribe({
      next: (items) => { this.clientes.set(items); this.loading.set(false); },
      error: () => { this.loading.set(false); this.toast.error('No se pudieron cargar los clientes.'); },
    });
  }

  openCrear(): void {
    this.form = { dni: '', nombres: '', apellidos: '', telefono: '', email: '', direccion: '', ciudad: '' };
    this.errors.set({});
    this.modal.set('crear');
  }

  openEditar(c: Cliente): void {
    this.modalCliente.set(c);
    this.form = {
      dni: c.dni, nombres: c.nombres, apellidos: c.apellidos, telefono: c.telefono,
      email: c.email, direccion: c.direccion, ciudad: c.ciudad,
    };
    this.originalSnapshot = JSON.stringify(this.form);
    this.errors.set({});
    this.modal.set('editar');
  }

  openHistorial(c: Cliente): void {
    this.modalCliente.set(c);
    this.modal.set('historial');
    this.historialLoading.set(true);
    this.pedidosSvc.list().subscribe({
      next: (items) => {
        this.historial.set(items.filter((p) => p.id_cliente === c.id_cliente));
        this.historialLoading.set(false);
      },
      error: () => { this.historialLoading.set(false); },
    });
  }

  closeModal(): void {
    this.modal.set(null);
    this.modalCliente.set(null);
    this.historial.set([]);
  }

  hasChanges(): boolean {
    return JSON.stringify(this.form) !== this.originalSnapshot;
  }

  validate(isEdit: boolean): boolean {
    const errs: FormErrors = {};
    if (!isEdit) {
      if (!/^\d{8}$|^\d{11}$/.test(this.form.dni)) errs.dni = 'DNI debe tener 8 u 11 dígitos.';
      else if (this.clientes().some((c) => c.dni === this.form.dni)) errs.dni = 'Este DNI ya está registrado.';
    }
    if (this.form.nombres.trim().length < 2) errs.nombres = 'Mínimo 2 caracteres.';
    if (this.form.apellidos.trim().length < 2) errs.apellidos = 'Mínimo 2 caracteres.';
    if (!/^\d{9}$/.test(this.form.telefono)) errs.telefono = 'Debe ser un número de 9 dígitos.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.form.email)) errs.email = 'Email inválido.';
    if (this.form.direccion.trim().length < 5) errs.direccion = 'Mínimo 5 caracteres.';
    if (!this.form.ciudad) errs.ciudad = 'Selecciona una ciudad.';
    this.errors.set(errs);
    return Object.keys(errs).length === 0;
  }

  guardarCrear(): void {
    if (!this.validate(false)) return;
    this.saving.set(true);
    const payload: ClientePayload = {
      dni: this.form.dni,
      nombres: this.form.nombres.trim(),
      apellidos: this.form.apellidos.trim(),
      telefono: this.form.telefono,
      email: this.form.email.trim(),
      direccion: this.form.direccion.trim(),
      ciudad: this.form.ciudad,
    };
    this.svc.create(payload).subscribe({
      next: (nuevo) => {
        this.clientes.update((arr) => [nuevo, ...arr]);
        this.toast.success('Cliente registrado correctamente');
        this.saving.set(false);
        this.closeModal();
      },
      error: (err) => {
        this.saving.set(false);
        this.errors.set({ dni: err?.error?.mensaje ?? 'No se pudo registrar el cliente.' });
      },
    });
  }

  guardarEditar(): void {
    if (!this.hasChanges() || !this.validate(true)) return;
    const c = this.modalCliente();
    if (!c) return;
    this.saving.set(true);
    const payload: ClientePayload = {
      nombres: this.form.nombres.trim(),
      apellidos: this.form.apellidos.trim(),
      telefono: this.form.telefono,
      email: this.form.email.trim(),
      direccion: this.form.direccion.trim(),
      ciudad: this.form.ciudad,
    };
    this.svc.update(c.id_cliente, payload).subscribe({
      next: (actualizado) => {
        this.clientes.update((arr) => arr.map((x) => (x.id_cliente === actualizado.id_cliente ? actualizado : x)));
        this.toast.success('Datos del cliente actualizados');
        this.saving.set(false);
        this.closeModal();
      },
      error: () => { this.saving.set(false); this.toast.error('No se pudo actualizar el cliente.'); },
    });
  }

  nombreCompleto(c: Cliente | { nombres: string; apellidos: string }): string {
    return `${c.nombres} ${c.apellidos}`;
  }

  formatFecha(iso: string): string {
    return new Date(iso).toLocaleDateString('es-PE');
  }

  estadoClass(estado: string): string {
    const k = estado.toLowerCase().replace(/\s+/g, '-');
    return `badge badge-${k}`;
  }
}
