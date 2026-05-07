import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';
import { SaleService } from '../../core/services/sale.service';
import { CopPipe } from '../../shared/pipes/cop.pipe';
import { PAYMENT_LABELS, PaymentMethod } from '../../core/models/sale.model';

@Component({
  selector: 'app-sale-list',
  standalone: true,
  imports: [FormsModule, RouterLink, CopPipe, DatePipe],
  template: `
    <div class="page fade-in">
      <div class="page-header">
        <div class="title-block">
          <h1>🛍️ Ventas</h1>
          <p>Historial completo de ventas registradas en el sistema.</p>
        </div>
        <div class="actions">
          <a routerLink="/app/pos" class="btn btn-primary">＋ Nueva venta</a>
        </div>
      </div>

      <div class="grid grid-3 mb-3">
        <div class="stat-card">
          <div class="stat-icon">🛍️</div>
          <div class="stat-body"><div class="label">Total ventas</div><div class="value">{{ sales.count() }}</div></div>
        </div>
        <div class="stat-card">
          <div class="stat-icon" style="background: var(--color-success-soft); color: var(--color-success)">💰</div>
          <div class="stat-body"><div class="label">Ingresos totales</div><div class="value">{{ sales.totalRevenue() | cop }}</div></div>
        </div>
        <div class="stat-card">
          <div class="stat-icon" style="background: var(--color-info-soft); color: var(--color-info)">🧾</div>
          <div class="stat-body"><div class="label">Con factura DIAN</div><div class="value">{{ withInvoice() }}</div></div>
        </div>
      </div>

      <div class="card">
        <div class="filters">
          <input class="input" type="search" placeholder="🔍 Buscar por número, cliente o vendedor..." [ngModel]="search()" (ngModelChange)="search.set($event)" />
          <select class="select" [ngModel]="payment()" (ngModelChange)="payment.set($event)">
            <option value="all">Todos los métodos</option>
            <option value="efectivo">Efectivo</option>
            <option value="tarjeta">Tarjeta</option>
            <option value="transferencia">Transferencia</option>
            <option value="credito">Crédito</option>
          </select>
        </div>

        @if (filtered().length === 0) {
          <div class="empty"><div class="icon">🛒</div><h3>Sin ventas</h3><p>Aún no se han registrado ventas en el sistema.</p></div>
        } @else {
          <div class="table-wrap mt-2">
            <table class="table">
              <thead>
                <tr><th>#</th><th>Fecha</th><th>Cliente</th><th>Vendedor</th><th>Pago</th><th class="text-right">Total</th><th>DIAN</th><th></th></tr>
              </thead>
              <tbody>
                @for (s of filtered(); track s.id) {
                  <tr>
                    <td><strong>{{ s.number }}</strong></td>
                    <td>{{ s.createdAt | date:'dd/MM/yy HH:mm' }}</td>
                    <td>{{ s.customerName }}</td>
                    <td>{{ s.sellerName }}</td>
                    <td><span class="badge badge-info">{{ paymentLabels[s.paymentMethod] }}</span></td>
                    <td class="text-right">{{ s.total | cop }}</td>
                    <td>
                      @if (s.invoiceId) { <span class="badge badge-success">✓ Facturada</span> }
                      @else { <span class="badge">Sin factura</span> }
                    </td>
                    <td><a [routerLink]="['/app/ventas', s.id]" class="btn btn-outline btn-sm">Ver →</a></td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        }
      </div>
    </div>
  `,
  styles: [`
    .filters { display: flex; gap: 0.6rem; flex-wrap: wrap; .input { flex: 1; min-width: 240px; } .select { width: 200px; } }
  `]
})
export class SaleListComponent {
  sales = inject(SaleService);
  search = signal('');
  payment = signal<'all' | PaymentMethod>('all');

  paymentLabels = PAYMENT_LABELS;
  withInvoice = computed(() => this.sales.sales().filter(s => !!s.invoiceId).length);

  filtered = computed(() => {
    const q = this.search().toLowerCase();
    const pm = this.payment();
    return this.sales.sales().filter(s => {
      if (pm !== 'all' && s.paymentMethod !== pm) return false;
      if (!q) return true;
      return `${s.number} ${s.customerName} ${s.sellerName}`.toLowerCase().includes(q);
    });
  });
}
