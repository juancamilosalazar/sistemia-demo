import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { UserService } from '../../core/services/user.service';
import { NotificationService } from '../../core/services/notification.service';
import { User } from '../../core/models/user.model';
import { Role, ROLE_LABELS } from '../../core/models/role.model';
import { ModalComponent } from '../../shared/components/modal/modal.component';
import { UserFormComponent } from './user-form.component';

@Component({
  selector: 'app-user-list',
  standalone: true,
  imports: [FormsModule, ModalComponent, UserFormComponent],
  template: `
    <div class="page fade-in">
      <div class="page-header">
        <div class="title-block">
          <h1>🔐 Usuarios y roles</h1>
          <p>Administra los usuarios del sistema y sus permisos por rol.</p>
        </div>
        <div class="actions">
          <button class="btn btn-primary" (click)="openCreate()">＋ Nuevo usuario</button>
        </div>
      </div>

      <div class="grid grid-3 mb-3">
        <div class="stat-card">
          <div class="stat-icon">👑</div>
          <div class="stat-body"><div class="label">Administradores</div><div class="value">{{ countByRole('admin') }}</div></div>
        </div>
        <div class="stat-card">
          <div class="stat-icon" style="background: var(--color-warning-soft); color: var(--color-warning)">🧑‍💼</div>
          <div class="stat-body"><div class="label">Empleados</div><div class="value">{{ countByRole('trabajador') }}</div></div>
        </div>
        <div class="stat-card">
          <div class="stat-icon" style="background: var(--color-info-soft); color: var(--color-info)">🛒</div>
          <div class="stat-body"><div class="label">Clientes</div><div class="value">{{ countByRole('cliente') }}</div></div>
        </div>
      </div>

      <div class="card">
        <div class="filters">
          <input class="input" type="search" placeholder="🔍 Buscar usuario..." [ngModel]="search()" (ngModelChange)="search.set($event)" />
          <div class="filter-pills">
            <button class="pill" [class.active]="roleFilter() === 'all'" (click)="roleFilter.set('all')">Todos</button>
            @for (r of roles; track r) {
              <button class="pill" [class.active]="roleFilter() === r" (click)="roleFilter.set(r)">{{ roleLabels[r] }}</button>
            }
          </div>
        </div>

        <div class="table-wrap mt-2">
          <table class="table">
            <thead>
              <tr><th>Usuario</th><th>Email</th><th>Documento</th><th>Rol</th><th>Estado</th><th></th></tr>
            </thead>
            <tbody>
              @for (u of filtered(); track u.id) {
                <tr>
                  <td>
                    <div class="cell-user">
                      <div class="avatar" [style.background]="u.avatarColor">{{ u.name[0] }}</div>
                      <div>
                        <strong>{{ u.name }}</strong>
                        <div class="muted small">{{ u.phone || '—' }}</div>
                      </div>
                    </div>
                  </td>
                  <td>{{ u.email }}</td>
                  <td>{{ u.documentType }} {{ u.documentNumber }}</td>
                  <td>
                    <span class="badge"
                      [class.badge-dark]="u.role === 'admin'"
                      [class.badge-warning]="u.role === 'trabajador'"
                      [class.badge-info]="u.role === 'cliente'">
                      {{ roleLabels[u.role] }}
                    </span>
                  </td>
                  <td>
                    @if (u.active) { <span class="badge badge-success">Activo</span> }
                    @else { <span class="badge badge-danger">Inactivo</span> }
                  </td>
                  <td>
                    <div class="row-actions">
                      <button class="btn btn-outline btn-sm" (click)="openEdit(u)">✎</button>
                      <button class="btn btn-sm" [style.background]="u.active ? 'var(--color-warning-soft)' : 'var(--color-success-soft)'" [style.color]="u.active ? 'var(--color-warning)' : 'var(--color-success)'" (click)="toggle(u)">
                        {{ u.active ? '⏸' : '▶' }}
                      </button>
                    </div>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </div>

      <app-modal [open]="modalOpen()" [title]="editing() ? 'Editar usuario' : 'Nuevo usuario'" [maxWidth]="540" (close)="closeModal()">
        <app-user-form [user]="editing()" (saved)="onSaved($event)" (cancel)="closeModal()"></app-user-form>
      </app-modal>
    </div>
  `,
  styles: [`
    .filters { display: flex; gap: 0.6rem; flex-wrap: wrap; align-items: center; .input { flex: 1; min-width: 220px; } }
    .filter-pills { display: flex; gap: 0.4rem; flex-wrap: wrap; }
    .pill {
      padding: 0.4rem 0.85rem; background: var(--color-gray-light); border: 1px solid transparent;
      border-radius: 999px; font-size: 0.82rem; cursor: pointer; color: var(--color-dark-soft);
      &:hover { background: var(--color-primary-soft); }
      &.active { background: var(--color-primary); color: var(--color-dark); font-weight: 600; }
    }
    .cell-user { display: flex; align-items: center; gap: 0.7rem; }
    .avatar { width: 36px; height: 36px; border-radius: 50%; color: white; display: grid; place-items: center; font-weight: 700; flex-shrink: 0; }
    .small { font-size: 0.78rem; }
    .row-actions { display: flex; gap: 0.3rem; }
  `]
})
export class UserListComponent {
  users = inject(UserService);
  notifications = inject(NotificationService);

  search = signal('');
  roleFilter = signal<'all' | Role>('all');

  roles: Role[] = ['admin', 'trabajador', 'cliente'];
  roleLabels = ROLE_LABELS;

  modalOpen = signal(false);
  editing = signal<User | null>(null);

  filtered = computed(() => {
    const q = this.search().toLowerCase();
    const r = this.roleFilter();
    return this.users.users().filter(u => {
      if (r !== 'all' && u.role !== r) return false;
      if (!q) return true;
      return `${u.name} ${u.email} ${u.documentNumber || ''}`.toLowerCase().includes(q);
    });
  });

  countByRole(r: Role): number { return this.users.byRole(r).length; }

  openCreate(): void { this.editing.set(null); this.modalOpen.set(true); }
  openEdit(u: User): void { this.editing.set(u); this.modalOpen.set(true); }
  closeModal(): void { this.modalOpen.set(false); this.editing.set(null); }

  onSaved(u: User): void {
    this.closeModal();
    this.notifications.success(`Usuario ${u.name} guardado correctamente.`);
  }

  toggle(u: User): void {
    this.users.toggleActive(u.id);
    this.notifications.info(`${u.name} ${u.active ? 'desactivado' : 'activado'}.`);
  }
}
