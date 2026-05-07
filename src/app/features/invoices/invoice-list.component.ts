import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';
import { InvoiceService } from '../../core/services/invoice.service';
import { CopPipe } from '../../shared/pipes/cop.pipe';
import { INVOICE_STATUS_LABELS, InvoiceStatus } from '../../core/models/invoice.model';

@Component({
  selector: 'app-invoice-list',
  standalone: true,
  imports: [FormsModule, RouterLink, CopPipe, DatePipe],
  template: `
    <div class="page fade-in">
      <div class="page-header">
        <div class="title-block">
          <h1>🏛️ Facturación electrónica DIAN</h1>
          <p>Gestiona, envía y consulta tus facturas electrónicas integradas con la DIAN.</p>
        </div>
      </div>

      <div class="grid grid-4 mb-3">
        <div class="stat-card">
          <div class="stat-icon">🧾</div>
          <div class="stat-body"><div class="label">Total facturas</div><div class="value">{{ invoices.invoices().length }}</div></div>
        </div>
        <div class="stat-card">
          <div class="stat-icon" style="background: var(--color-success-soft); color: var(--color-success)">✓</div>
          <div class="stat-body"><div class="label">Aceptadas DIAN</div><div class="value">{{ invoices.accepted().length }}</div></div>
        </div>
        <div class="stat-card">
          <div class="stat-icon" style="background: var(--color-danger-soft); color: var(--color-danger)">✕</div>
          <div class="stat-body"><div class="label">Rechazadas</div><div class="value">{{ invoices.rejected().length }}</div></div>
        </div>
        <div class="stat-card">
          <div class="stat-icon" style="background: var(--color-info-soft); color: var(--color-info)">💰</div>
          <div class="stat-body"><div class="label">Total facturado</div><div class="value">{{ totalFacturado() | cop }}</div></div>
        </div>
      </div>

      <div class="card">
        <div class="filters">
          <input class="input" type="search" placeholder="🔍 Buscar por número, cliente o CUFE..." [ngModel]="search()" (ngModelChange)="search.set($event)" />
          <select class="select" [ngModel]="statusFilter()" (ngModelChange)="statusFilter.set($event)">
            <option value="all">Todos los estados</option>
            <option value="borrador">Borrador</option>
            <option value="enviando">Enviando</option>
            <option value="aceptada">Aceptada</option>
            <option value="rechazada">Rechazada</option>
          </select>
        </div>

        @if (filtered().length === 0) {
          <div class="empty"><div class="icon">🧾</div><h3>Sin facturas</h3><p>Genera ventas e inicia la facturación electrónica.</p></div>
        } @else {
          <div class="table-wrap mt-2">
            <table class="table">
              <thead>
                <tr><th>Número</th><th>Fecha</th><th>Cliente</th><th>Documento</th><th class="text-right">Total</th><th>Estado</th><th></th></tr>
              </thead>
              <tbody>
                @for (i of filtered(); track i.id) {
                  <tr>
                    <td>
                      <strong>{{ i.number }}</strong>
                      <div class="muted small">CUFE: {{ i.dian.cufe.substring(0, 16) }}...</div>
                    </td>
                    <td>{{ i.issuedAt | date:'dd/MM/yy HH:mm' }}</td>
                    <td>{{ i.customerName }}</td>
                    <td>{{ i.customerDoc }}</td>
                    <td class="text-right">{{ i.total | cop }}</td>
                    <td>
                      <span class="badge"
                        [class.badge-success]="i.status === 'aceptada'"
                        [class.badge-warning]="i.status === 'enviando'"
                        [class.badge-danger]="i.status === 'rechazada'"
                        [class.badge-primary]="i.status === 'borrador'">
                        {{ statusLabels[i.status] }}
                      </span>
                    </td>
                    <td><a [routerLink]="['/app/facturacion', i.id]" class="btn btn-outline btn-sm">Ver →</a></td>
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
    .small { font-size: 0.72rem; }
  `]
})
export class InvoiceListComponent {
  invoices = inject(InvoiceService);
  search = signal('');
  statusFilter = signal<'all' | InvoiceStatus>('all');
  statusLabels = INVOICE_STATUS_LABELS;

  totalFacturado = computed(() => this.invoices.accepted().reduce((s, i) => s + i.total, 0));

  filtered = computed(() => {
    const q = this.search().toLowerCase();
    const st = this.statusFilter();
    return this.invoices.invoices().filter(i => {
      if (st !== 'all' && i.status !== st) return false;
      if (!q) return true;
      return `${i.number} ${i.customerName} ${i.dian.cufe}`.toLowerCase().includes(q);
    });
  });
}
