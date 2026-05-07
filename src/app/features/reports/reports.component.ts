import { Component, computed, inject, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { SaleService } from '../../core/services/sale.service';
import { ProductService } from '../../core/services/product.service';
import { InvoiceService } from '../../core/services/invoice.service';
import { UserService } from '../../core/services/user.service';
import { CopPipe } from '../../shared/pipes/cop.pipe';
import { AreaChartComponent } from '../../shared/components/charts/area-chart.component';
import { DonutChartComponent } from '../../shared/components/charts/donut-chart.component';
import { HorizontalBarComponent } from '../../shared/components/charts/horizontal-bar.component';
import { HeatmapComponent } from '../../shared/components/charts/heatmap.component';

const dayKey = (d: Date) => d.toISOString().substring(0, 10);

type Period = 7 | 14 | 30;

@Component({
  selector: 'app-reports',
  standalone: true,
  imports: [
    CopPipe, DecimalPipe,
    AreaChartComponent, DonutChartComponent, HorizontalBarComponent, HeatmapComponent
  ],
  templateUrl: './reports.component.html',
  styleUrl: './reports.component.scss'
})
export class ReportsComponent {
  sales = inject(SaleService);
  products = inject(ProductService);
  invoices = inject(InvoiceService);
  users = inject(UserService);

  period = signal<Period>(30);
  periods: { value: Period; label: string }[] = [
    { value: 7, label: '7 días' },
    { value: 14, label: '14 días' },
    { value: 30, label: '30 días' }
  ];

  formatCop = (v: number) => '$ ' + new Intl.NumberFormat('es-CO', { maximumFractionDigits: 0 }).format(Math.round(v));
  formatCopShort = (v: number) => {
    if (v >= 1_000_000) return '$' + (v / 1_000_000).toFixed(1) + 'M';
    if (v >= 1_000) return '$' + Math.round(v / 1_000) + 'k';
    return '$' + Math.round(v);
  };
  formatNumber = (v: number) => new Intl.NumberFormat('es-CO').format(Math.round(v));

  // Filtrar ventas dentro del periodo
  filteredSales = computed(() => {
    const days = this.period();
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - days);
    cutoff.setHours(0, 0, 0, 0);
    return this.sales.sales().filter(s => new Date(s.createdAt) >= cutoff);
  });

  totalIngresos = computed(() => this.filteredSales().reduce((s, x) => s + x.total, 0));
  ticketPromedio = computed(() => {
    const f = this.filteredSales();
    return f.length > 0 ? this.totalIngresos() / f.length : 0;
  });

  totalUnidadesVendidas = computed(() =>
    this.filteredSales().reduce((sum, s) => sum + s.items.reduce((a, i) => a + i.quantity, 0), 0)
  );

  valorInventario = computed(() =>
    this.products.products().reduce((s, p) => s + p.cost * p.stock, 0)
  );

  margenBruto = computed(() => {
    let cost = 0, revenue = 0;
    for (const s of this.filteredSales()) {
      for (const it of s.items) {
        const p = this.products.getById(it.productId);
        cost += (p?.cost ?? 0) * it.quantity;
        revenue += it.subtotal;
      }
    }
    return revenue - cost;
  });

  margenPct = computed(() => {
    const rev = this.filteredSales().reduce((s, x) => {
      for (const it of x.items) s += it.subtotal;
      return s;
    }, 0);
    return rev > 0 ? (this.margenBruto() / rev) * 100 : 0;
  });

  // Tendencia diaria
  salesTrend = computed(() => {
    const days = this.period();
    const map = new Map<string, number>();
    const now = new Date();
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date();
      d.setDate(now.getDate() - i);
      map.set(dayKey(d), 0);
    }
    for (const s of this.filteredSales()) {
      const k = dayKey(new Date(s.createdAt));
      if (map.has(k)) map.set(k, map.get(k)! + s.total);
    }
    const result: { label: string; value: number }[] = [];
    map.forEach((value, key) => {
      const d = new Date(key);
      result.push({
        label: d.toLocaleDateString('es-CO', { day: '2-digit', month: 'short' }),
        value
      });
    });
    return result;
  });

  // Donut categorías
  byCategory = computed(() => {
    const map = new Map<string, number>();
    for (const s of this.filteredSales()) {
      for (const it of s.items) {
        const p = this.products.getById(it.productId);
        if (!p) continue;
        map.set(p.category, (map.get(p.category) ?? 0) + it.total);
      }
    }
    return [...map.entries()]
      .sort((a, b) => b[1] - a[1])
      .map(([label, value]) => ({ label, value }));
  });

  byPayment = computed(() => {
    const map = new Map<string, number>();
    const labels: Record<string, { label: string; color: string }> = {
      efectivo: { label: 'Efectivo', color: '#2EAE7E' },
      tarjeta: { label: 'Tarjeta', color: '#4F89C4' },
      transferencia: { label: 'Transferencia', color: '#6E9AB0' },
      credito: { label: 'Crédito', color: '#E4A34A' }
    };
    for (const s of this.filteredSales()) {
      map.set(s.paymentMethod, (map.get(s.paymentMethod) ?? 0) + s.total);
    }
    return [...map.entries()].map(([key, value]) => ({
      label: labels[key]?.label ?? key,
      value,
      color: labels[key]?.color
    }));
  });

  // Top productos (por ingresos)
  topProductos = computed(() => {
    const counts = new Map<string, { id: string; name: string; qty: number; revenue: number }>();
    for (const s of this.filteredSales()) {
      for (const it of s.items) {
        const c = counts.get(it.productId) ?? { id: it.productId, name: it.name, qty: 0, revenue: 0 };
        c.qty += it.quantity;
        c.revenue += it.total;
        counts.set(it.productId, c);
      }
    }
    return [...counts.values()]
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 8)
      .map(p => ({ label: p.name, value: p.revenue, sublabel: `${p.qty} und` }));
  });

  // Top vendedores
  topVendedores = computed(() => {
    const map = new Map<string, { id: string; name: string; count: number; amount: number }>();
    for (const s of this.filteredSales()) {
      const v = map.get(s.sellerId) ?? { id: s.sellerId, name: s.sellerName, count: 0, amount: 0 };
      v.count++; v.amount += s.total;
      map.set(s.sellerId, v);
    }
    return [...map.values()]
      .sort((a, b) => b.amount - a.amount)
      .map(v => ({ label: v.name, value: v.amount, sublabel: `${v.count} ventas` }));
  });

  // Top clientes
  topClientes = computed(() => {
    const map = new Map<string, { id: string; name: string; count: number; amount: number }>();
    for (const s of this.filteredSales()) {
      if (!s.customerId) continue;
      const v = map.get(s.customerId) ?? { id: s.customerId, name: s.customerName, count: 0, amount: 0 };
      v.count++; v.amount += s.total;
      map.set(s.customerId, v);
    }
    return [...map.values()]
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 5)
      .map(c => ({ label: c.name, value: c.amount, sublabel: `${c.count} compras` }));
  });

  // DIAN distribution
  dianDistribution = computed(() => {
    const counts: Record<string, number> = { aceptada: 0, rechazada: 0, borrador: 0, enviando: 0 };
    for (const i of this.invoices.invoices()) counts[i.status] = (counts[i.status] ?? 0) + 1;
    return [
      { label: 'Aceptadas', value: counts['aceptada'], color: '#2EAE7E' },
      { label: 'Rechazadas', value: counts['rechazada'], color: '#D75A5A' },
      { label: 'Borradores', value: counts['borrador'], color: '#96BBCE' },
      { label: 'En envío', value: counts['enviando'], color: '#E4A34A' }
    ].filter(d => d.value > 0);
  });

  dianAcceptanceRate = computed(() => {
    const total = this.invoices.invoices().length;
    return total > 0 ? (this.invoices.accepted().length / total) * 100 : 0;
  });

  // Heatmap: 7 días x 24 horas (de los últimos 30 días)
  heatmap = computed(() => {
    const grid: number[][] = Array.from({ length: 7 }, () => Array(24).fill(0));
    for (const s of this.filteredSales()) {
      const d = new Date(s.createdAt);
      grid[d.getDay()][d.getHours()] += 1;
    }
    return grid;
  });

  // Stock por categoría
  stockByCategory = computed(() => {
    const map = new Map<string, number>();
    for (const p of this.products.products()) {
      map.set(p.category, (map.get(p.category) ?? 0) + p.stock);
    }
    return [...map.entries()].map(([label, value]) => ({ label, value }));
  });

  // Days helpers
  bestDay = computed(() => {
    const trend = this.salesTrend();
    if (trend.length === 0) return null;
    return trend.reduce((best, p) => p.value > best.value ? p : best, trend[0]);
  });

  productosCriticos = computed(() => this.products.lowStock().length);
  productosAgotados = computed(() => this.products.outOfStock().length);
}
