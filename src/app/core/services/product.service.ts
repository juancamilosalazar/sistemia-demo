import { Injectable, signal, computed } from '@angular/core';
import { StorageService } from './storage.service';
import { Product } from '../models/product.model';

@Injectable({ providedIn: 'root' })
export class ProductService {
  private _products = signal<Product[]>([]);
  readonly products = this._products.asReadonly();
  readonly activeProducts = computed(() => this._products().filter(p => p.active));
  readonly lowStock = computed(() => this._products().filter(p => p.active && p.stock <= p.minStock));
  readonly outOfStock = computed(() => this._products().filter(p => p.active && p.stock === 0));

  constructor(private storage: StorageService) {
    this._products.set(this.storage.getProducts());
  }

  refresh(): void {
    this._products.set(this.storage.getProducts());
  }

  getById(id: string): Product | undefined {
    return this._products().find(p => p.id === id);
  }

  create(input: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>): Product {
    const product: Product = {
      ...input,
      id: 'p-' + Date.now().toString(36),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    const next = [...this._products(), product];
    this._products.set(next);
    this.storage.setProducts(next);
    return product;
  }

  update(id: string, changes: Partial<Product>): Product | undefined {
    const next = this._products().map(p =>
      p.id === id ? { ...p, ...changes, updatedAt: new Date().toISOString() } : p
    );
    this._products.set(next);
    this.storage.setProducts(next);
    return next.find(p => p.id === id);
  }

  remove(id: string): void {
    const next = this._products().filter(p => p.id !== id);
    this._products.set(next);
    this.storage.setProducts(next);
  }

  decrementStock(id: string, qty: number): void {
    const prod = this.getById(id);
    if (!prod) return;
    this.update(id, { stock: Math.max(0, prod.stock - qty) });
  }

  incrementStock(id: string, qty: number): void {
    const prod = this.getById(id);
    if (!prod) return;
    this.update(id, { stock: prod.stock + qty });
  }
}
