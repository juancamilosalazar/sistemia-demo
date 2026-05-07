import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ProductService } from '../../core/services/product.service';
import { SaleService } from '../../core/services/sale.service';
import { UserService } from '../../core/services/user.service';
import { AuthService } from '../../core/services/auth.service';
import { InvoiceService } from '../../core/services/invoice.service';
import { NotificationService } from '../../core/services/notification.service';
import { Product, CATEGORIES, ProductCategory } from '../../core/models/product.model';
import { SaleItem, PaymentMethod, PAYMENT_LABELS } from '../../core/models/sale.model';
import { CopPipe } from '../../shared/pipes/cop.pipe';

interface CartLine extends SaleItem {}

@Component({
  selector: 'app-pos',
  standalone: true,
  imports: [FormsModule, CopPipe],
  templateUrl: './pos.component.html',
  styleUrl: './pos.component.scss'
})
export class PosComponent {
  products = inject(ProductService);
  sales = inject(SaleService);
  users = inject(UserService);
  auth = inject(AuthService);
  invoices = inject(InvoiceService);
  notifications = inject(NotificationService);
  private router = inject(Router);

  search = signal('');
  selectedCategory = signal<ProductCategory | 'all'>('all');

  cart = signal<CartLine[]>([]);
  customerId = signal<string | null>(null);
  paymentMethod = signal<PaymentMethod>('efectivo');
  notes = signal('');
  generateInvoice = signal(true);
  processing = signal(false);

  categories = ['all', ...CATEGORIES] as const;
  paymentMethods: PaymentMethod[] = ['efectivo', 'tarjeta', 'transferencia', 'credito'];
  paymentLabels = PAYMENT_LABELS;

  customers = this.users.customers;

  filteredProducts = computed(() => {
    const q = this.search().toLowerCase().trim();
    const cat = this.selectedCategory();
    return this.products.activeProducts().filter(p => {
      if (p.stock <= 0) return false;
      if (q && !(`${p.name} ${p.sku}`.toLowerCase().includes(q))) return false;
      if (cat !== 'all' && p.category !== cat) return false;
      return true;
    });
  });

  subtotal = computed(() => this.cart().reduce((s, i) => s + i.subtotal, 0));
  ivaTotal = computed(() => this.cart().reduce((s, i) => s + i.ivaAmount, 0));
  total = computed(() => this.subtotal() + this.ivaTotal());

  addToCart(p: Product): void {
    const existing = this.cart().find(c => c.productId === p.id);
    if (existing) {
      this.changeQty(p.id, existing.quantity + 1);
      return;
    }
    const sub = p.price;
    const ivaA = +(sub * (p.iva / 100)).toFixed(2);
    const line: CartLine = {
      productId: p.id, sku: p.sku, name: p.name,
      quantity: 1, unitPrice: p.price, ivaRate: p.iva,
      ivaAmount: ivaA, subtotal: sub, total: sub + ivaA
    };
    this.cart.set([...this.cart(), line]);
  }

  changeQty(productId: string, qty: number): void {
    const product = this.products.getById(productId);
    if (!product) return;
    const safeQty = Math.max(1, Math.min(qty, product.stock));
    this.cart.set(
      this.cart().map(line => {
        if (line.productId !== productId) return line;
        const sub = safeQty * line.unitPrice;
        const ivaA = +(sub * (line.ivaRate / 100)).toFixed(2);
        return { ...line, quantity: safeQty, subtotal: sub, ivaAmount: ivaA, total: sub + ivaA };
      })
    );
  }

  removeFromCart(productId: string): void {
    this.cart.set(this.cart().filter(l => l.productId !== productId));
  }

  clearCart(): void {
    this.cart.set([]);
    this.customerId.set(null);
    this.notes.set('');
  }

  finalize(): void {
    if (this.cart().length === 0) {
      this.notifications.warn('El carrito está vacío.');
      return;
    }
    this.processing.set(true);
    const seller = this.auth.user()!;
    const customer = this.customerId() ? this.users.getById(this.customerId()!) : null;
    setTimeout(() => {
      const sale = this.sales.create({
        customerId: customer?.id ?? null,
        customerName: customer?.name ?? 'Consumidor Final',
        sellerId: seller.id,
        sellerName: seller.name,
        items: this.cart(),
        subtotal: this.subtotal(),
        ivaTotal: this.ivaTotal(),
        total: this.total(),
        paymentMethod: this.paymentMethod(),
        notes: this.notes() || undefined
      });
      this.notifications.success(`Venta ${sale.number} registrada.`, 'Operación completada');

      if (this.generateInvoice()) {
        const invoice = this.invoices.createDraft(sale, seller.name);
        this.notifications.info(`Factura ${invoice.number} generada en borrador.`, 'Listo para enviar a DIAN');
        this.router.navigate(['/app/facturacion', invoice.id]);
      } else {
        this.router.navigate(['/app/ventas', sale.id]);
      }

      this.clearCart();
      this.processing.set(false);
    }, 700);
  }
}
