import { Component, computed, inject } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { ProductService } from '../../core/services/product.service';
import { SaleService } from '../../core/services/sale.service';
import { InvoiceService } from '../../core/services/invoice.service';
import { UserService } from '../../core/services/user.service';
import { CopPipe } from '../../shared/pipes/cop.pipe';
import { SparklineComponent } from '../../shared/components/charts/sparkline.component';
import { AreaChartComponent } from '../../shared/components/charts/area-chart.component';
import { DonutChartComponent } from '../../shared/components/charts/donut-chart.component';
import { HorizontalBarComponent } from '../../shared/components/charts/horizontal-bar.component';

const dayKey = (d: Date) => d.toISOString().substring(0, 10);
const shortLabel = (d: Date) => d.toLocaleDateString('es-CO', { day: '2-digit', month: 'short' });
const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [RouterLink, CopPipe, DecimalPipe, SparklineComponent, AreaChartComponent, DonutChartComponent, HorizontalBarComponent],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss'
})
export class DashboardComponent {
  auth = inject(AuthService);
  products = inject(ProductService);
  sales = inject(SaleService);
  invoices = inject(InvoiceService);
  users = inject(UserService);

  user = this.auth.user;
  role = this.auth.role;

  formatCop = (v: number) => '$ ' + new Intl.NumberFormat('es-CO', { maximumFractionDigits: 0 }).format(Math.round(v));
  formatCopShort = (v: number) => {
    if (v >= 1_000_000) return '$' + (v / 1_000_000).toFixed(1) + 'M';
    if (v >= 1_000) return '$' + Math.round(v / 1_000) + 'k';
    return '$' + Math.round(v);
  };

  // Series helpers
  private dailySeries(days = 14) {
    const map = new Map<string, number>();
    const now = new Date();
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date();
      d.setDate(now.getDate() - i);
      map.set(dayKey(d), 0);
    }
    for (const s of this.sales.sales()) {
      const k = dayKey(new Date(s.createdAt));
      if (map.has(k)) map.set(k, map.get(k)! + s.total);
    }
    const result: { label: string; value: number; date: Date }[] = [];
    map.forEach((value, key) => {
      const d = new Date(key);
      result.push({ label: shortLabel(d), value, date: d });
    });
    return result;
  }

  // Today / yesterday / week
  todayRange = computed(() => {
    const today = startOfDay(new Date());
    const yesterday = new Date(today); yesterday.setDate(today.getDate() - 1);
    const weekStart = new Date(today); weekStart.setDate(today.getDate() - 6);
    const prevWeekStart = new Date(today); prevWeekStart.setDate(today.getDate() - 13);
    return { today, yesterday, weekStart, prevWeekStart };
  });

  todayRevenue = computed(() => {
    const { today } = this.todayRange();
    return this.sales.sales()
      .filter(s => startOfDay(new Date(s.createdAt)).getTime() === today.getTime())
      .reduce((sum, s) => sum + s.total, 0);
  });

  yesterdayRevenue = computed(() => {
    const { yesterday, today } = this.todayRange();
    return this.sales.sales()
      .filter(s => {
        const d = startOfDay(new Date(s.createdAt));
        return d.getTime() === yesterday.getTime() && d.getTime() < today.getTime();
      })
      .reduce((sum, s) => sum + s.total, 0);
  });

  thisWeekRevenue = computed(() => {
    const { weekStart } = this.todayRange();
    return this.sales.sales()
      .filter(s => new Date(s.createdAt) >= weekStart)
      .reduce((sum, s) => sum + s.total, 0);
  });

  prevWeekRevenue = computed(() => {
    const { prevWeekStart, weekStart } = this.todayRange();
    return this.sales.sales()
      .filter(s => {
        const d = new Date(s.createdAt);
        return d >= prevWeekStart && d < weekStart;
      })
      .reduce((sum, s) => sum + s.total, 0);
  });

  weekDeltaPct = computed(() => {
    const cur = this.thisWeekRevenue();
    const prev = this.prevWeekRevenue();
    if (prev === 0) return cur > 0 ? 100 : 0;
    return ((cur - prev) / prev) * 100;
  });

  todayVsYesterdayPct = computed(() => {
    const cur = this.todayRevenue();
    const prev = this.yesterdayRevenue();
    if (prev === 0) return cur > 0 ? 100 : 0;
    return ((cur - prev) / prev) * 100;
  });

  // Series para gráficos
  salesSeries14d = computed(() => this.dailySeries(14));
  salesSeries7d = computed(() => this.dailySeries(7));

  salesSparkline = computed(() => this.salesSeries7d().map(p => p.value));

  // Avg ticket
  avgTicket = computed(() => {
    const c = this.sales.count();
    return c > 0 ? this.sales.totalRevenue() / c : 0;
  });

  // Donut: por categoría (con CopPipe-friendly format)
  categoryBreakdown = computed(() => {
    const map = new Map<string, number>();
    for (const s of this.sales.sales()) {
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

  // Donut: por método de pago
  paymentBreakdown = computed(() => {
    const map = new Map<string, number>();
    const labels: Record<string, { label: string; color: string }> = {
      efectivo: { label: 'Efectivo', color: '#2EAE7E' },
      tarjeta: { label: 'Tarjeta', color: '#4F89C4' },
      transferencia: { label: 'Transferencia', color: '#6E9AB0' },
      credito: { label: 'Crédito', color: '#E4A34A' }
    };
    for (const s of this.sales.sales()) {
      map.set(s.paymentMethod, (map.get(s.paymentMethod) ?? 0) + s.total);
    }
    return [...map.entries()]
      .sort((a, b) => b[1] - a[1])
      .map(([key, value]) => ({
        label: labels[key]?.label ?? key,
        value,
        color: labels[key]?.color
      }));
  });

  topProductsBars = computed(() => {
    const counts = new Map<string, { id: string; name: string; qty: number; revenue: number }>();
    for (const s of this.sales.sales()) {
      for (const it of s.items) {
        const c = counts.get(it.productId) ?? { id: it.productId, name: it.name, qty: 0, revenue: 0 };
        c.qty += it.quantity;
        c.revenue += it.total;
        counts.set(it.productId, c);
      }
    }
    return [...counts.values()]
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5)
      .map(p => ({
        label: p.name,
        value: p.revenue,
        sublabel: `${p.qty} und`
      }));
  });

  recentSales = computed(() => this.sales.sales().slice(0, 4));

  myPurchases = computed(() => {
    const id = this.user()?.id;
    return id ? this.sales.byCustomer(id) : [];
  });
  myInvoices = computed(() => {
    const id = this.user()?.id;
    return id ? this.invoices.byCustomer(id) : [];
  });
  myTotalSpent = computed(() => this.myPurchases().reduce((s, x) => s + x.total, 0));
  myMonthlySpent = computed(() => {
    const map = new Map<string, number>();
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      map.set(`${d.getFullYear()}-${d.getMonth()}`, 0);
    }
    for (const s of this.myPurchases()) {
      const d = new Date(s.createdAt);
      const k = `${d.getFullYear()}-${d.getMonth()}`;
      if (map.has(k)) map.set(k, map.get(k)! + s.total);
    }
    const months = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
    const result: { label: string; value: number }[] = [];
    map.forEach((value, key) => {
      const [y, m] = key.split('-').map(Number);
      result.push({ label: months[m], value });
    });
    return result;
  });

  // Cards de alertas (stock bajo + DIAN status)
  dianAccepted = computed(() => this.invoices.accepted().length);
  dianRejected = computed(() => this.invoices.rejected().length);
  dianAcceptanceRate = computed(() => {
    const total = this.invoices.invoices().length;
    return total > 0 ? (this.dianAccepted() / total) * 100 : 0;
  });

  greeting(): string {
    const h = new Date().getHours();
    if (h < 12) return 'Buenos días';
    if (h < 19) return 'Buenas tardes';
    return 'Buenas noches';
  }
}
