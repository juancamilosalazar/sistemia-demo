import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';
import { InvoiceService } from '../../core/services/invoice.service';
import { DianService, DianStep } from '../../core/services/dian.service';
import { NotificationService } from '../../core/services/notification.service';
import { AuthService } from '../../core/services/auth.service';
import { CopPipe } from '../../shared/pipes/cop.pipe';
import { INVOICE_STATUS_LABELS } from '../../core/models/invoice.model';
import { PAYMENT_LABELS } from '../../core/models/sale.model';
import { DEMO_COMPANY } from '../../core/models/company.model';

@Component({
  selector: 'app-invoice-detail',
  standalone: true,
  imports: [RouterLink, CopPipe, DatePipe],
  templateUrl: './invoice-detail.component.html',
  styleUrl: './invoice-detail.component.scss'
})
export class InvoiceDetailComponent {
  private route = inject(ActivatedRoute);
  invoices = inject(InvoiceService);
  dian = inject(DianService);
  notifications = inject(NotificationService);
  auth = inject(AuthService);

  company = DEMO_COMPANY;
  statusLabels = INVOICE_STATUS_LABELS;
  paymentLabels = PAYMENT_LABELS;

  steps = signal<DianStep[]>([]);
  sending = signal(false);
  showXml = signal(false);

  invoiceId = computed(() => this.route.snapshot.paramMap.get('id'));
  invoice = computed(() => {
    const id = this.invoiceId();
    this.invoices.invoices();
    return id ? this.invoices.getById(id) : undefined;
  });

  isClient = computed(() => this.auth.role() === 'cliente');

  sendToDian(): void {
    const inv = this.invoice();
    if (!inv) return;
    if (inv.status === 'aceptada') {
      this.notifications.info('Esta factura ya fue aceptada por la DIAN.');
      return;
    }

    this.sending.set(true);
    this.steps.set([]);
    this.invoices.updateStatus(inv.id, 'enviando', 'Iniciando proceso...');

    this.dian.send(inv).subscribe({
      next: (step) => {
        this.steps.update(s => [...s, step]);
        if (step.status === 'aceptada' || step.status === 'rechazada') {
          this.invoices.updateStatus(inv.id, step.status, step.message, step.timestamp);
          this.sending.set(false);
          if (step.status === 'aceptada') {
            this.notifications.success(`Factura ${inv.number} aceptada por la DIAN.`, '✓ Validada');
          } else {
            this.notifications.error('La DIAN rechazó la factura.', step.message);
          }
        }
      }
    });
  }

  downloadJson(): void {
    const inv = this.invoice();
    if (!inv) return;
    const data = JSON.stringify(inv, null, 2);
    this.download(data, `${inv.number}.json`, 'application/json');
    this.notifications.success('Documento JSON descargado.');
  }

  downloadXml(): void {
    const inv = this.invoice();
    if (!inv) return;
    const xml = inv.dian.xmlPreview || this.dian.buildXmlPreview(inv);
    this.download(xml, `${inv.number}.xml`, 'application/xml');
    this.notifications.success('Documento XML UBL 2.1 descargado.');
  }

  private download(content: string, filename: string, type: string): void {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = filename; a.click();
    URL.revokeObjectURL(url);
  }

  copyCufe(): void {
    const inv = this.invoice();
    if (!inv) return;
    navigator.clipboard.writeText(inv.dian.cufe);
    this.notifications.info('CUFE copiado al portapapeles.');
  }
}
