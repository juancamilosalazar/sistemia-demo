import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ProductService } from '../../core/services/product.service';
import { NotificationService } from '../../core/services/notification.service';
import { Product, CATEGORIES, ProductCategory } from '../../core/models/product.model';
import { CopPipe } from '../../shared/pipes/cop.pipe';
import { ModalComponent } from '../../shared/components/modal/modal.component';

@Component({
  selector: 'app-catalog',
  standalone: true,
  imports: [FormsModule, CopPipe, ModalComponent],
  template: `
    <div class="page fade-in">
      <div class="page-header">
        <div class="title-block">
          <h1>🛒 Catálogo de productos</h1>
          <p>Explora nuestros productos. Para cotizar o comprar, contacta al asesor.</p>
        </div>
      </div>

      <div class="card">
        <div class="filters">
          <input class="input" type="search" placeholder="🔍 Buscar producto..." [ngModel]="search()" (ngModelChange)="search.set($event)" />
          <div class="filter-pills">
            @for (cat of categories; track cat) {
              <button class="pill" [class.active]="selectedCategory() === cat" (click)="selectedCategory.set(cat)">
                {{ cat === 'all' ? 'Todas' : cat }}
              </button>
            }
          </div>
        </div>

        @if (filtered().length === 0) {
          <div class="empty"><div class="icon">🔍</div><h3>No hay productos</h3></div>
        } @else {
          <div class="catalog mt-2">
            @for (p of filtered(); track p.id) {
              <div class="prod" (click)="viewProduct(p)">
                <div class="prod-img">{{ p.image }}</div>
                <div class="prod-cat">{{ p.category }}</div>
                <h3>{{ p.name }}</h3>
                <p class="muted small">{{ p.description }}</p>
                <div class="price">{{ p.price | cop }}</div>
                @if (p.stock <= p.minStock && p.stock > 0) {
                  <div class="warn">⚠️ Pocas unidades</div>
                } @else if (p.stock === 0) {
                  <div class="out">Agotado</div>
                }
              </div>
            }
          </div>
        }
      </div>

      <app-modal [open]="!!selected()" [title]="selected()?.name ?? ''" [maxWidth]="540" (close)="selected.set(null)">
        @if (selected(); as p) {
          <div class="detail">
            <div class="detail-img">{{ p.image }}</div>
            <span class="badge badge-primary">{{ p.category }}</span>
            <p>{{ p.description }}</p>

            <div class="detail-row"><span class="muted">SKU:</span><strong>{{ p.sku }}</strong></div>
            <div class="detail-row"><span class="muted">Unidad:</span><strong>{{ p.unit }}</strong></div>
            <div class="detail-row"><span class="muted">IVA:</span><strong>{{ p.iva }}%</strong></div>
            <div class="detail-row"><span class="muted">Disponibilidad:</span>
              @if (p.stock === 0) { <span class="badge badge-danger">Agotado</span> }
              @else if (p.stock <= p.minStock) { <span class="badge badge-warning">Pocas unidades</span> }
              @else { <span class="badge badge-success">Disponible</span> }
            </div>

            <div class="price-final">
              <span class="muted small">Precio</span>
              <div class="price-big">{{ p.price | cop }}</div>
              <span class="muted small">+ {{ p.iva }}% IVA = {{ p.price * (1 + p.iva/100) | cop }}</span>
            </div>

            <button class="btn btn-primary btn-block btn-lg" (click)="contact(p)">📞 Solicitar cotización</button>
          </div>
        }
      </app-modal>
    </div>
  `,
  styles: [`
    .filters { display: flex; gap: 0.6rem; flex-wrap: wrap; align-items: center; .input { flex: 1; min-width: 220px; } }
    .filter-pills { display: flex; gap: 0.4rem; flex-wrap: wrap; }
    .pill {
      padding: 0.4rem 0.85rem; background: var(--color-gray-light); border: 1px solid transparent;
      border-radius: 999px; font-size: 0.82rem; cursor: pointer; color: var(--color-dark-soft);
      transition: all var(--t-fast);
      &:hover { background: var(--color-primary-soft); }
      &.active { background: var(--color-primary); color: var(--color-dark); font-weight: 600; }
    }
    .catalog { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 1rem; }
    .prod {
      background: var(--color-white);
      border: 1px solid var(--color-gray-light);
      border-radius: var(--radius-lg);
      padding: 1rem;
      cursor: pointer;
      transition: all var(--t-fast);
      &:hover { transform: translateY(-3px); border-color: var(--color-primary); box-shadow: var(--shadow-md); }
    }
    .prod-img { font-size: 3.5rem; text-align: center; padding: 1rem 0; background: linear-gradient(135deg, var(--color-primary-soft), var(--color-gray-light)); border-radius: var(--radius-md); margin-bottom: 0.6rem; }
    .prod-cat { font-size: 0.7rem; text-transform: uppercase; letter-spacing: 0.05em; color: var(--color-primary-dark); font-weight: 700; }
    .prod h3 { font-size: 0.95rem; margin: 0.3rem 0; }
    .prod .small { font-size: 0.78rem; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
    .prod .price { font-size: 1.2rem; font-weight: 700; color: var(--color-dark); margin-top: 0.5rem; }
    .prod .warn { color: var(--color-warning); font-size: 0.78rem; font-weight: 600; margin-top: 0.3rem; }
    .prod .out { color: var(--color-danger); font-size: 0.78rem; font-weight: 600; margin-top: 0.3rem; }

    .detail-img { font-size: 5rem; text-align: center; padding: 1.5rem; background: var(--color-gray-light); border-radius: var(--radius-md); margin-bottom: 1rem; }
    .detail-row { display: flex; justify-content: space-between; padding: 0.4rem 0; border-bottom: 1px dashed var(--color-gray-light); }
    .price-final { background: var(--color-primary-soft); padding: 1rem; border-radius: var(--radius-md); text-align: center; margin: 1rem 0; }
    .price-big { font-size: 2rem; font-weight: 700; color: var(--color-dark); }
    .small { font-size: 0.78rem; }
  `]
})
export class CatalogComponent {
  products = inject(ProductService);
  notifications = inject(NotificationService);

  search = signal('');
  selectedCategory = signal<ProductCategory | 'all'>('all');
  selected = signal<Product | null>(null);

  categories = ['all', ...CATEGORIES] as const;

  filtered = computed(() => {
    const q = this.search().toLowerCase();
    const cat = this.selectedCategory();
    return this.products.activeProducts().filter(p => {
      if (cat !== 'all' && p.category !== cat) return false;
      if (q && !`${p.name} ${p.sku} ${p.description}`.toLowerCase().includes(q)) return false;
      return true;
    });
  });

  viewProduct(p: Product): void { this.selected.set(p); }

  contact(p: Product): void {
    this.notifications.success(`Hemos recibido tu interés en ${p.name}. Un asesor se comunicará contigo pronto.`, '¡Solicitud enviada!');
    this.selected.set(null);
  }
}
