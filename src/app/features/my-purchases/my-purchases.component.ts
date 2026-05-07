import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';
import { AuthService } from '../../core/services/auth.service';
import { SaleService } from '../../core/services/sale.service';
import { InvoiceService } from '../../core/services/invoice.service';
import { CopPipe } from '../../shared/pipes/cop.pipe';
import { PAYMENT_LABELS } from '../../core/models/sale.model';

@Component({
  selector: 'app-my-purchases',
  standalone: true,
  imports: [RouterLink, CopPipe, DatePipe],
  template: `
    <div class="page fade-in">
      <div class="page-header">
        <div class="title-block">
          <h1>🧾 Mis compras y facturas</h1>
          <p>Consulta el historial de tus compras y descarga tus facturas electrónicas DIAN.</p>
        </div>
      </div>

      <div class="grid grid-3 mb-3">
        <div class="stat-card">
          <div class="stat-icon">🛒</div>
          <div class="stat-body"><div class="label">Compras realizadas</div><div class="value">{{ myPurchases().length }}</div></div>
        </div>
        <div class="stat-card">
          <div class="stat-icon" style="background: var(--color-success-soft); color: var(--color-success)">💰</div>
          <div class="stat-body"><div class="label">Total invertido</div><div class="value">{{ totalSpent() | cop }}</div></div>
        </div>
        <div class="stat-card">
          <div class="stat-icon" style="background: var(--color-info-soft); color: var(--color-info)">🧾</div>
          <div class="stat-body"><div class="label">Facturas DIAN</div><div class="value">{{ myInvoices().length }}</div></div>
        </div>
      </div>

      @if (myPurchases().length === 0) {
        <div class="card empty"><div class="icon">🛒</div><h3>Aún no has realizado compras</h3><p>Explora el catálogo para conocer nuestros productos.</p><a routerLink="/app/catalogo" class="btn btn-primary mt-2">Ir al catálogo</a></div>
      } @else {
        <div class="card">
          <h3>Historial</h3>
          <div class="purchase-list">
            @for (s of myPurchases(); track s.id) {
              <div class="purchase">
                <div class="head">
                  <div>
                    <strong>{{ s.number }}</strong>
                    <div class="muted small">{{ s.createdAt | date:'mediumDate' }} · {{ paymentLabels[s.paymentMethod] }}</div>
                  </div>
                  <div class="amount">{{ s.total | cop }}</div>
                </div>
                <div class="items">
                  @for (it of s.items; track it.productId) {
                    <span class="item">{{ it.quantity }}× {{ it.name }}</span>
                  }
                </div>
                <div class="actions">
                  @if (s.invoiceId) {
                    <a [routerLink]="['/app/facturacion', s.invoiceId]" class="btn btn-outline btn-sm">🧾 Ver factura DIAN</a>
                  } @else {
                    <span class="badge badge-warning">Sin factura</span>
                  }
                </div>
              </div>
            }
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .purchase-list { display: flex; flex-direction: column; gap: 0.7rem; }
    .purchase { padding: 1rem; border: 1px solid var(--color-gray-light); border-radius: var(--radius-md); transition: all var(--t-fast); &:hover { border-color: var(--color-primary); } }
    .head { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.5rem; }
    .head strong { font-size: 1rem; }
    .amount { font-size: 1.2rem; font-weight: 700; color: var(--color-dark); }
    .small { font-size: 0.78rem; }
    .items { padding: 0.5rem 0; display: flex; flex-wrap: wrap; gap: 0.4rem; border-top: 1px dashed var(--color-gray-light); margin-top: 0.6rem; padding-top: 0.6rem; }
    .item { background: var(--color-gray-light); padding: 0.25rem 0.7rem; border-radius: 999px; font-size: 0.78rem; }
    .actions { display: flex; gap: 0.4rem; margin-top: 0.5rem; }
  `]
})
export class MyPurchasesComponent {
  auth = inject(AuthService);
  sales = inject(SaleService);
  invoices = inject(InvoiceService);

  paymentLabels = PAYMENT_LABELS;

  myPurchases = computed(() => {
    const id = this.auth.user()?.id;
    return id ? this.sales.byCustomer(id) : [];
  });

  myInvoices = computed(() => {
    const id = this.auth.user()?.id;
    return id ? this.invoices.byCustomer(id) : [];
  });

  totalSpent = computed(() => this.myPurchases().reduce((s, x) => s + x.total, 0));
}
