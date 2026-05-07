import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { UserService } from '../../core/services/user.service';
import { SaleService } from '../../core/services/sale.service';
import { NotificationService } from '../../core/services/notification.service';
import { User } from '../../core/models/user.model';
import { CopPipe } from '../../shared/pipes/cop.pipe';
import { ModalComponent } from '../../shared/components/modal/modal.component';
import { UserFormComponent } from '../users/user-form.component';

@Component({
  selector: 'app-customer-list',
  standalone: true,
  imports: [FormsModule, CopPipe, ModalComponent, UserFormComponent],
  template: `
    <div class="page fade-in">
      <div class="page-header">
        <div class="title-block">
          <h1>👥 Clientes</h1>
          <p>Base de datos de clientes con su historial de compras.</p>
        </div>
        <div class="actions">
          <button class="btn btn-primary" (click)="openCreate()">＋ Nuevo cliente</button>
        </div>
      </div>

      <div class="card">
        <input class="input" type="search" placeholder="🔍 Buscar cliente..." [ngModel]="search()" (ngModelChange)="search.set($event)" />

        @if (filtered().length === 0) {
          <div class="empty mt-2"><div class="icon">👥</div><h3>Sin clientes</h3></div>
        } @else {
          <div class="customer-grid mt-2">
            @for (c of filtered(); track c.id) {
              <div class="customer-card">
                <div class="head">
                  <div class="avatar" [style.background]="c.avatarColor">{{ c.name[0] }}</div>
                  <div>
                    <strong>{{ c.name }}</strong>
                    <div class="muted small">{{ c.email }}</div>
                  </div>
                  <button class="btn btn-outline btn-sm" (click)="openEdit(c)">✎</button>
                </div>
                <div class="body">
                  <div class="info-row"><span class="muted">Documento:</span><span>{{ c.documentType }} {{ c.documentNumber }}</span></div>
                  <div class="info-row"><span class="muted">Teléfono:</span><span>{{ c.phone || '—' }}</span></div>
                  <div class="info-row"><span class="muted">Ciudad:</span><span>{{ c.city || '—' }}</span></div>
                </div>
                <div class="footer">
                  <div><strong>{{ purchaseCount(c.id) }}</strong><span class="muted">compras</span></div>
                  <div><strong>{{ totalPurchased(c.id) | cop }}</strong><span class="muted">facturado</span></div>
                </div>
              </div>
            }
          </div>
        }
      </div>

      <app-modal [open]="modalOpen()" [title]="editing() ? 'Editar cliente' : 'Nuevo cliente'" [maxWidth]="540" (close)="closeModal()">
        <app-user-form [user]="editing()" (saved)="onSaved($event)" (cancel)="closeModal()"></app-user-form>
      </app-modal>
    </div>
  `,
  styles: [`
    .customer-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 1rem; }
    .customer-card { border: 1px solid var(--color-gray-light); border-radius: var(--radius-md); padding: 1rem; background: var(--color-white); transition: all var(--t-fast); }
    .customer-card:hover { border-color: var(--color-primary); box-shadow: var(--shadow-sm); }
    .head { display: flex; align-items: center; gap: 0.7rem; margin-bottom: 0.85rem; }
    .head strong { display: block; font-size: 0.95rem; }
    .head > div:nth-child(2) { flex: 1; min-width: 0; overflow: hidden; }
    .head .small, .body .muted, .footer .muted { font-size: 0.78rem; }
    .avatar { width: 40px; height: 40px; border-radius: 50%; color: white; display: grid; place-items: center; font-weight: 700; flex-shrink: 0; }
    .body { display: flex; flex-direction: column; gap: 0.3rem; padding: 0.7rem 0; border-top: 1px dashed var(--color-gray-light); border-bottom: 1px dashed var(--color-gray-light); }
    .info-row { display: flex; justify-content: space-between; font-size: 0.85rem; }
    .footer { display: flex; justify-content: space-around; padding-top: 0.85rem; }
    .footer > div { display: flex; flex-direction: column; align-items: center; }
    .footer strong { font-size: 1.05rem; color: var(--color-dark); }
  `]
})
export class CustomerListComponent {
  users = inject(UserService);
  sales = inject(SaleService);
  notifications = inject(NotificationService);

  search = signal('');
  modalOpen = signal(false);
  editing = signal<User | null>(null);

  filtered = computed(() => {
    const q = this.search().toLowerCase();
    return this.users.users()
      .filter(u => u.role === 'cliente')
      .filter(u => !q || `${u.name} ${u.email} ${u.documentNumber || ''}`.toLowerCase().includes(q));
  });

  purchaseCount(id: string): number { return this.sales.byCustomer(id).length; }
  totalPurchased(id: string): number {
    return this.sales.byCustomer(id).reduce((s, x) => s + x.total, 0);
  }

  openCreate(): void {
    this.editing.set({
      id: '', name: '', email: '', role: 'cliente', active: true, createdAt: ''
    } as User);
    this.editing.set(null);
    this.modalOpen.set(true);
  }
  openEdit(u: User): void { this.editing.set(u); this.modalOpen.set(true); }
  closeModal(): void { this.modalOpen.set(false); this.editing.set(null); }
  onSaved(u: User): void {
    this.closeModal();
    this.notifications.success(`Cliente ${u.name} guardado.`);
  }
}
