import { Injectable, signal, computed } from '@angular/core';
import { StorageService } from './storage.service';
import { Invoice, InvoiceStatus } from '../models/invoice.model';
import { Sale } from '../models/sale.model';
import { DianService } from './dian.service';
import { SaleService } from './sale.service';
import { UserService } from './user.service';

@Injectable({ providedIn: 'root' })
export class InvoiceService {
  private _invoices = signal<Invoice[]>([]);
  readonly invoices = this._invoices.asReadonly();
  readonly accepted = computed(() => this._invoices().filter(i => i.status === 'aceptada'));
  readonly rejected = computed(() => this._invoices().filter(i => i.status === 'rechazada'));

  constructor(
    private storage: StorageService,
    private dian: DianService,
    private sales: SaleService,
    private users: UserService
  ) {
    this._invoices.set(this.storage.getInvoices());
  }

  refresh(): void { this._invoices.set(this.storage.getInvoices()); }
  getById(id: string): Invoice | undefined { return this._invoices().find(i => i.id === id); }
  getBySaleId(saleId: string): Invoice | undefined { return this._invoices().find(i => i.saleId === saleId); }
  byCustomer(customerId: string): Invoice[] { return this._invoices().filter(i => i.customerId === customerId); }

  private nextNumber(): { number: string; consecutive: number } {
    const n = this._invoices().length + 1;
    return { number: `FE-${String(n).padStart(4, '0')}`, consecutive: n };
  }

  /**
   * Crea factura en estado borrador a partir de una venta.
   */
  createDraft(sale: Sale, issuedBy: string): Invoice {
    const customer = this.users.getById(sale.customerId ?? '');
    const { number, consecutive } = this.nextNumber();
    const dianMeta = this.dian.prepareMeta(consecutive);
    const invoice: Invoice = {
      id: 'i-' + Date.now().toString(36),
      number,
      saleId: sale.id,
      customerId: sale.customerId,
      customerName: sale.customerName,
      customerDoc: customer?.documentNumber ?? 'C.F.',
      customerEmail: customer?.email,
      items: sale.items,
      subtotal: sale.subtotal,
      ivaTotal: sale.ivaTotal,
      total: sale.total,
      paymentMethod: sale.paymentMethod,
      status: 'borrador',
      dian: dianMeta,
      issuedBy,
      issuedAt: new Date().toISOString()
    };
    invoice.dian.xmlPreview = this.dian.buildXmlPreview(invoice);
    const next = [invoice, ...this._invoices()];
    this._invoices.set(next);
    this.storage.setInvoices(next);
    this.sales.attachInvoice(sale.id, invoice.id);
    return invoice;
  }

  updateStatus(id: string, status: InvoiceStatus, message: string, acceptedAt?: string): void {
    const next = this._invoices().map(i => {
      if (i.id !== id) return i;
      return {
        ...i,
        status,
        dian: { ...i.dian, responseMessage: message, acceptedAt: acceptedAt ?? i.dian.acceptedAt }
      };
    });
    this._invoices.set(next);
    this.storage.setInvoices(next);
  }
}
