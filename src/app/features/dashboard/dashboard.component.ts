import { Component, computed, inject, signal, OnInit } from '@angular/core';
import { PedidosService } from '../../core/pedidos.service';
import { Pedido } from '../../core/models';

interface BarDatum { label: string; value: number; isToday: boolean; }

@Component({
  selector: 'fd-dashboard',
  standalone: true,
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css',
})
export class DashboardComponent implements OnInit {
  private pedidos = inject(PedidosService);

  loading = signal(true);
  data = signal<Pedido[]>([]);

  totalHoy = computed(() => this.data().length);
  totalPendientes = computed(() => this.data().filter((p) => p.estado === 'Pendiente').length);
  totalEnRuta = computed(() => this.data().filter((p) => p.estado === 'En ruta').length);
  totalEntregados = computed(() => this.data().filter((p) => p.estado === 'Entregado').length);

  fecha = this.formatFecha(new Date());

  bars: BarDatum[] = this.buildWeekData();
  maxBar = Math.max(...this.bars.map((b) => b.value), 1);

  ngOnInit(): void {
    this.pedidos.list().subscribe({
      next: (items) => { this.data.set(items); this.loading.set(false); },
      error: () => this.loading.set(false),
    });
  }

  private formatFecha(d: Date): string {
    return d.toLocaleDateString('es-PE', {
      weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
    });
  }

  private buildWeekData(): BarDatum[] {
    const dias = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
    const valores = [18, 24, 15, 30, 22, 12, 8];
    const todayIdx = Math.max(0, (new Date().getDay() + 6) % 7);
    return dias.map((d, i) => ({ label: d, value: valores[i], isToday: i === todayIdx }));
  }

  barHeight(value: number): number {
    return Math.round((value / this.maxBar) * 180);
  }
}
