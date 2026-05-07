import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ProductService } from '../../core/services/product.service';
import { AuthService } from '../../core/services/auth.service';
import { NotificationService } from '../../core/services/notification.service';
import { Product, CATEGORIES, ProductCategory } from '../../core/models/product.model';
import { CopPipe } from '../../shared/pipes/cop.pipe';
import { ModalComponent } from '../../shared/components/modal/modal.component';
import { ProductFormComponent } from './product-form.component';

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [FormsModule, CopPipe, ModalComponent, ProductFormComponent],
  templateUrl: './product-list.component.html',
  styleUrl: './product-list.component.scss'
})
export class ProductListComponent {
  products = inject(ProductService);
  auth = inject(AuthService);
  notifications = inject(NotificationService);

  search = signal('');
  selectedCategory = signal<ProductCategory | 'all'>('all');
  stockFilter = signal<'all' | 'low' | 'out'>('all');
  view = signal<'grid' | 'table'>('grid');

  modalOpen = signal(false);
  editingProduct = signal<Product | null>(null);

  confirmDeleteId = signal<string | null>(null);

  categories = ['all', ...CATEGORIES] as const;

  filtered = computed(() => {
    const q = this.search().toLowerCase().trim();
    const cat = this.selectedCategory();
    const stock = this.stockFilter();
    return this.products.products().filter(p => {
      if (q && !(`${p.name} ${p.sku} ${p.description}`.toLowerCase().includes(q))) return false;
      if (cat !== 'all' && p.category !== cat) return false;
      if (stock === 'low' && p.stock > p.minStock) return false;
      if (stock === 'out' && p.stock !== 0) return false;
      return true;
    });
  });

  isAdmin = computed(() => this.auth.role() === 'admin');

  openCreate(): void {
    this.editingProduct.set(null);
    this.modalOpen.set(true);
  }

  openEdit(p: Product): void {
    this.editingProduct.set(p);
    this.modalOpen.set(true);
  }

  closeModal(): void {
    this.modalOpen.set(false);
    this.editingProduct.set(null);
  }

  saved(p: Product): void {
    this.closeModal();
    this.notifications.success(`Producto ${p.name} guardado correctamente.`, 'Inventario actualizado');
  }

  askDelete(id: string): void {
    this.confirmDeleteId.set(id);
  }

  cancelDelete(): void { this.confirmDeleteId.set(null); }

  doDelete(): void {
    const id = this.confirmDeleteId();
    if (!id) return;
    const p = this.products.getById(id);
    this.products.remove(id);
    this.confirmDeleteId.set(null);
    this.notifications.info(`Producto ${p?.name ?? ''} eliminado.`);
  }

  productToDelete = computed(() => {
    const id = this.confirmDeleteId();
    return id ? this.products.getById(id) : null;
  });

  stockStatus(p: Product): { label: string; cls: string } {
    if (p.stock === 0) return { label: 'Agotado', cls: 'badge-danger' };
    if (p.stock <= p.minStock) return { label: 'Bajo', cls: 'badge-warning' };
    return { label: 'Disponible', cls: 'badge-success' };
  }
}
