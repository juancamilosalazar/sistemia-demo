import { Component, computed, inject } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';
import { SaleService } from '../../core/services/sale.service';
import { InvoiceService } from '../../core/services/invoice.service';
import { AuthService } from '../../core/services/auth.service';
import { NotificationService } from '../../core/services/notification.service';
import { CopPipe } from '../../shared/pipes/cop.pipe';
import { PAYMENT_LABELS } from '../../core/models/sale.model';

@Component({
  selector: 'app-sale-detail',
  standalone: true,
  imports: [RouterLink, CopPipe, DatePipe],
  template: `
    <div class="page fade-in">
      @let s = sale();
      @if (!s) {
        <div class="empty"><div class="icon">❓</div><h3>Venta no encontrada</h3></div>
      } @else {
        <div class="page-header">
          <div class="title-block">
            <h1>Venta {{ s.number }}</h1>
            <p>{{ s.createdAt | date:'fullDate' }} · {{ s.createdAt | date:'HH:mm' }}</p>
          </div>
          <div class="actions">
            <a routerLink="/app/ventas" class="btn btn-outline">← Volver</a>
            @if (!s.invoiceId) {
              <button class="btn btn-primary" (click)="generateInvoice()">🏛️ Generar factura DIAN</button>
            } @else {
              <a [routerLink]="['/app/facturacion', s.invoiceId]" class="btn btn-primary">Ver factura →</a>
            }
          </div>
        </div>

        <div class="grid grid-2">
          <div class="card">
            <h3>Detalle de la venta</h3>
            <div class="info-grid">
              <div><span class="muted">Cliente</span><strong>{{ s.customerName }}</strong></div>
              <div><span class="muted">Vendedor</span><strong>{{ s.sellerName }}</strong></div>
              <div><span class="muted">Método de pago</span><strong>{{ paymentLabels[s.paymentMethod] }}</strong></div>
              <div><span class="muted">Estado factura</span>
                @if (s.invoiceId) { <span class="badge badge-success">Facturada</span> }
                @else { <span class="badge badge-warning">Pendiente</span> }
              </div>
            </div>

            @if (s.notes) {
              <div class="mt-2">
                <span class="muted">Notas</span>
                <p>{{ s.notes }}</p>
              </div>
            }
          </div>

          <div class="card">
            <h3>Resumen financiero</h3>
            <div class="totals">
              <div class="row"><span>Subtotal</span><span>{{ s.subtotal | cop }}</span></div>
              <div class="row"><span>IVA</span><span>{{ s.ivaTotal | cop }}</span></div>
              <div class="row total"><span>Total</span><span>{{ s.total | cop }}</span></div>
            </div>
          </div>
        </div>

        <div class="card mt-3">
          <h3>Productos</h3>
          <div class="table-wrap">
            <table class="table">
              <thead>
                <tr><th>Producto</th><th>SKU</th><th class="text-right">Cant</th><th class="text-right">P. unit</th><th class="text-right">IVA</th><th class="text-right">Total</th></tr>
              </thead>
              <tbody>
                @for (it of s.items; track it.productId) {
                  <tr>
                    <td><strong>{{ it.name }}</strong></td>
                    <td>{{ it.sku }}</td>
                    <td class="text-right">{{ it.quantity }}</td>
                    <td class="text-right">{{ it.unitPrice | cop }}</td>
                    <td class="text-right">{{ it.ivaAmount | cop }} ({{ it.ivaRate }}%)</td>
                    <td class="text-right"><strong>{{ it.total | cop }}</strong></td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .info-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
      gap: 0.85rem 1rem;
      div { display: flex; flex-direction: column; }
      span.muted { font-size: 0.78rem; color: var(--color-gray-dark); }
      strong { color: var(--color-dark); }
    }
    .totals .row { display: flex; justify-content: space-between; padding: 0.4rem 0; }
    .totals .row.total { font-size: 1.2rem; font-weight: 700; border-top: 1px solid var(--color-gray-light); margin-top: 0.5rem; padding-top: 0.7rem; }
  `]
})
export class SaleDetailComponent {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private auth = inject(AuthService);
  private notifications = inject(NotificationService);
  sales = inject(SaleService);
  invoices = inject(InvoiceService);

  paymentLabels = PAYMENT_LABELS;

  saleId = computed(() => this.route.snapshot.paramMap.get('id'));
  sale = computed(() => {
    const id = this.saleId();
    this.sales.sales();
    return id ? this.sales.getById(id) : undefined;
  });

  generateInvoice(): void {
    const s = this.sale();
    if (!s) return;
    const invoice = this.invoices.createDraft(s, this.auth.user()!.name);
    this.notifications.success(`Factura ${invoice.number} creada en borrador.`);
    this.router.navigate(['/app/facturacion', invoice.id]);
  }
}
