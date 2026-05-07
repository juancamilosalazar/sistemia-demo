import { Injectable } from '@angular/core';
import {
  INITIAL_PRODUCTS,
  INITIAL_USERS,
  INITIAL_SALES,
  INITIAL_INVOICES
} from '../data/mock-data';
import { Product } from '../models/product.model';
import { User } from '../models/user.model';
import { Sale } from '../models/sale.model';
import { Invoice } from '../models/invoice.model';

const KEY = {
  products: 'sistemia.demo.products',
  users: 'sistemia.demo.users',
  sales: 'sistemia.demo.sales',
  invoices: 'sistemia.demo.invoices',
  session: 'sistemia.demo.session',
  initialized: 'sistemia.demo.initialized',
  version: 'sistemia.demo.version'
};

const DATA_VERSION = '1.1.0';

@Injectable({ providedIn: 'root' })
export class StorageService {
  constructor() {
    this.bootstrap();
  }

  private bootstrap(): void {
    const version = localStorage.getItem(KEY.version);
    if (!localStorage.getItem(KEY.initialized) || version !== DATA_VERSION) {
      this.seed();
    }
  }

  seed(): void {
    localStorage.setItem(KEY.products, JSON.stringify(INITIAL_PRODUCTS));
    localStorage.setItem(KEY.users, JSON.stringify(INITIAL_USERS));
    localStorage.setItem(KEY.sales, JSON.stringify(INITIAL_SALES));
    localStorage.setItem(KEY.invoices, JSON.stringify(INITIAL_INVOICES));
    localStorage.setItem(KEY.initialized, 'true');
    localStorage.setItem(KEY.version, DATA_VERSION);
  }

  reset(): void {
    localStorage.removeItem(KEY.session);
    this.seed();
  }

  // Generic helpers
  get<T>(key: string): T | null {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  }
  set<T>(key: string, value: T): void {
    localStorage.setItem(key, JSON.stringify(value));
  }
  remove(key: string): void {
    localStorage.removeItem(key);
  }

  // Domain helpers
  getProducts(): Product[]  { return this.get<Product[]>(KEY.products) ?? []; }
  setProducts(p: Product[]) { this.set(KEY.products, p); }

  getUsers(): User[]  { return this.get<User[]>(KEY.users) ?? []; }
  setUsers(u: User[]) { this.set(KEY.users, u); }

  getSales(): Sale[]  { return this.get<Sale[]>(KEY.sales) ?? []; }
  setSales(s: Sale[]) { this.set(KEY.sales, s); }

  getInvoices(): Invoice[]  { return this.get<Invoice[]>(KEY.invoices) ?? []; }
  setInvoices(i: Invoice[]) { this.set(KEY.invoices, i); }

  getSession(): string | null { return localStorage.getItem(KEY.session); }
  setSession(userId: string): void { localStorage.setItem(KEY.session, userId); }
  clearSession(): void { localStorage.removeItem(KEY.session); }
}
