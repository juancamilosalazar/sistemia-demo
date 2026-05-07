import { Component, EventEmitter, Input, OnInit, Output, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ProductService } from '../../core/services/product.service';
import { Product, CATEGORIES, ProductCategory } from '../../core/models/product.model';

const EMOJIS = ['👕', '👖', '👞', '👟', '🎧', '🔌', '🖱️', '📓', '🖊️', '🎒', '🍵', '💡', '🥃', '📱', '⌚', '👜', '🧢', '🛍️', '📚', '🪑'];

@Component({
  selector: 'app-product-form',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './product-form.component.html',
  styleUrl: './product-form.component.scss'
})
export class ProductFormComponent implements OnInit {
  @Input() product: Product | null = null;
  @Output() saved = new EventEmitter<Product>();
  @Output() cancel = new EventEmitter<void>();

  private products = inject(ProductService);

  categories = CATEGORIES;
  emojis = EMOJIS;

  form = signal({
    sku: '',
    name: '',
    description: '',
    category: 'Ropa' as ProductCategory,
    price: 0,
    cost: 0,
    iva: 19,
    stock: 0,
    minStock: 5,
    unit: 'unidad',
    image: '👕',
    active: true
  });

  ngOnInit(): void {
    if (this.product) {
      const p = this.product;
      this.form.set({
        sku: p.sku, name: p.name, description: p.description, category: p.category,
        price: p.price, cost: p.cost, iva: p.iva, stock: p.stock, minStock: p.minStock,
        unit: p.unit, image: p.image, active: p.active
      });
    }
  }

  set<K extends keyof ReturnType<typeof this.form>>(key: K, value: any): void {
    this.form.update(f => ({ ...f, [key]: value }));
  }

  selectEmoji(e: string): void { this.set('image', e); }

  save(): void {
    const data = this.form();
    if (!data.sku || !data.name || data.price <= 0) return;
    if (this.product) {
      const updated = this.products.update(this.product.id, data);
      if (updated) this.saved.emit(updated);
    } else {
      const created = this.products.create(data);
      this.saved.emit(created);
    }
  }
}
