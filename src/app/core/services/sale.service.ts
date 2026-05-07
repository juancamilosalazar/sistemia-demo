import { Injectable, signal, computed } from '@angular/core';
import { StorageService } from './storage.service';
import { Sale } from '../models/sale.model';
import { ProductService } from './product.service';

@Injectable({ providedIn: 'root' })
export class SaleService {
  private _sales = signal<Sale[]>([]);
  readonly sales = this._sales.asReadonly();
  readonly totalRevenue = computed(() => this._sales().reduce((s, x) => s + x.total, 0));
  readonly count = computed(() => this._sales().length);

  constructor(private storage: StorageService, private products: ProductService) {
    this._sales.set(this.storage.getSales());
  }

  refresh(): void { this._sales.set(this.storage.getSales()); }
  getById(id: string): Sale | undefined { return this._sales().find(s => s.id === id); }
  byCustomer(customerId: string): Sale[] { return this._sales().filter(s => s.customerId === customerId); }
  bySeller(sellerId: string): Sale[] { return this._sales().filter(s => s.sellerId === sellerId); }

  private nextNumber(): string {
    const n = this._sales().length + 1;
    return `SALE-${String(n).padStart(4, '0')}`;
  }

  create(input: Omit<Sale, 'id' | 'number' | 'createdAt'>): Sale {
    const sale: Sale = {
      ...input,
      id: 's-' + Date.now().toString(36),
      number: this.nextNumber(),
      createdAt: new Date().toISOString()
    };
    sale.items.forEach(it => this.products.decrementStock(it.productId, it.quantity));
    const next = [sale, ...this._sales()];
    this._sales.set(next);
    this.storage.setSales(next);
    return sale;
  }

  attachInvoice(saleId: string, invoiceId: string): void {
    const next = this._sales().map(s => (s.id === saleId ? { ...s, invoiceId } : s));
    this._sales.set(next);
    this.storage.setSales(next);
  }
}
