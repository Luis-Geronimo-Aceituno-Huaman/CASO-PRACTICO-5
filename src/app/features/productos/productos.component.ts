import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ProductosService } from '../../core/productos.service';
import { Producto, ProductoPayload } from '../../core/models';
import { ToastService } from '../../shared/toast.service';

const CATEGORIAS = ['Laptops', 'Monitores', 'Accesorios', 'Audio', 'Almacenamiento', 'Impresoras'];

type ModalKind = 'crear' | 'editar' | null;

interface FormErrors {
  nombre?: string;
  categoria?: string;
  precio?: string;
  stock?: string;
  descripcion?: string;
}

@Component({
  selector: 'fd-productos',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './productos.component.html',
  styleUrl: './productos.component.css',
})
export class ProductosComponent implements OnInit {
  private svc = inject(ProductosService);
  private toast = inject(ToastService);

  readonly categorias = CATEGORIAS;

  loading = signal(true);
  productos = signal<Producto[]>([]);
  search = signal('');
  filtroCategoria = signal('');

  filtered = computed(() => {
    const q = this.search().toLowerCase().trim();
    const cat = this.filtroCategoria();
    return this.productos().filter((p) => {
      if (q && !p.nombre.toLowerCase().includes(q)) return false;
      if (cat && p.categoria !== cat) return false;
      return true;
    });
  });

  modal = signal<ModalKind>(null);
  modalProducto = signal<Producto | null>(null);

  form: ProductoPayload = this.emptyForm();
  originalSnapshot = '';
  errors = signal<FormErrors>({});
  saving = signal(false);

  ngOnInit(): void { this.fetch(); }

  fetch(): void {
    this.loading.set(true);
    this.svc.list().subscribe({
      next: (items) => { this.productos.set(items); this.loading.set(false); },
      error: () => { this.loading.set(false); this.toast.error('No se pudieron cargar los productos.'); },
    });
  }

  openCrear(): void {
    this.form = this.emptyForm();
    this.errors.set({});
    this.modal.set('crear');
  }

  openEditar(p: Producto): void {
    this.modalProducto.set(p);
    this.form = {
      nombre: p.nombre,
      descripcion: p.descripcion,
      precio: p.precio,
      stock: p.stock,
      categoria: p.categoria,
    };
    this.originalSnapshot = JSON.stringify(this.form);
    this.errors.set({});
    this.modal.set('editar');
  }

  closeModal(): void {
    this.modal.set(null);
    this.modalProducto.set(null);
  }

  hasChanges(): boolean {
    return JSON.stringify(this.form) !== this.originalSnapshot;
  }

  validate(): boolean {
    const errs: FormErrors = {};
    if (!this.form.nombre || this.form.nombre.trim().length < 3) errs.nombre = 'Mínimo 3 caracteres.';
    if (!this.form.categoria) errs.categoria = 'Selecciona una categoría.';
    if (this.form.precio == null || this.form.precio <= 0) errs.precio = 'Precio debe ser mayor a 0.';
    if (this.form.stock == null || this.form.stock < 0) errs.stock = 'Stock no puede ser negativo.';
    if (!this.form.descripcion || this.form.descripcion.trim().length < 5) errs.descripcion = 'Mínimo 5 caracteres.';
    this.errors.set(errs);
    return Object.keys(errs).length === 0;
  }

  guardarCrear(): void {
    if (!this.validate()) return;
    this.saving.set(true);
    this.svc.create(this.normalize()).subscribe({
      next: (nuevo) => {
        this.productos.update((arr) => [nuevo, ...arr]);
        this.toast.success('Producto registrado correctamente');
        this.saving.set(false);
        this.closeModal();
      },
      error: (err) => {
        this.saving.set(false);
        this.toast.error(err?.error?.mensaje ?? 'No se pudo registrar el producto.');
      },
    });
  }

  guardarEditar(): void {
    if (!this.hasChanges() || !this.validate()) return;
    const p = this.modalProducto();
    if (!p) return;
    this.saving.set(true);
    this.svc.update(p.id_producto, this.normalize()).subscribe({
      next: (actualizado) => {
        this.productos.update((arr) => arr.map((x) => (x.id_producto === actualizado.id_producto ? actualizado : x)));
        this.toast.success('Producto actualizado correctamente');
        this.saving.set(false);
        this.closeModal();
      },
      error: () => { this.saving.set(false); this.toast.error('No se pudo actualizar el producto.'); },
    });
  }

  eliminar(p: Producto): void {
    if (!confirm(`¿Eliminar el producto "${p.nombre}" del catálogo?`)) return;
    this.svc.remove(p.id_producto).subscribe({
      next: () => {
        this.productos.update((arr) => arr.filter((x) => x.id_producto !== p.id_producto));
        this.toast.success('Producto eliminado');
      },
      error: () => this.toast.error('No se pudo eliminar el producto.'),
    });
  }

  private emptyForm(): ProductoPayload {
    return { nombre: '', descripcion: '', precio: 0, stock: 0, categoria: '' };
  }

  private normalize(): ProductoPayload {
    return {
      nombre: this.form.nombre.trim(),
      descripcion: this.form.descripcion.trim(),
      precio: Number(this.form.precio),
      stock: Number(this.form.stock),
      categoria: this.form.categoria,
    };
  }

  stockClass(stock: number): string {
    if (stock === 0) return 'stock-out';
    if (stock < 10) return 'stock-low';
    return 'stock-ok';
  }

  stockLabel(stock: number): string {
    if (stock === 0) return 'Sin stock';
    if (stock < 10) return `${stock} (bajo)`;
    return `${stock}`;
  }
}
