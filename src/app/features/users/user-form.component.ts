import { Component, EventEmitter, Input, OnInit, Output, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { UserService } from '../../core/services/user.service';
import { User } from '../../core/models/user.model';
import { Role, ROLE_LABELS } from '../../core/models/role.model';

@Component({
  selector: 'app-user-form',
  standalone: true,
  imports: [FormsModule],
  template: `
    <form (submit)="save(); $event.preventDefault()">
      <div class="grid grid-2">
        <div class="form-group">
          <label>Nombre completo *</label>
          <input class="input" required [ngModel]="form().name" (ngModelChange)="set('name', $event)" name="name" />
        </div>
        <div class="form-group">
          <label>Email *</label>
          <input class="input" type="email" required [ngModel]="form().email" (ngModelChange)="set('email', $event)" name="email" />
        </div>
      </div>

      <div class="grid grid-2">
        <div class="form-group">
          <label>Rol *</label>
          <select class="select" [ngModel]="form().role" (ngModelChange)="set('role', $event)" name="role">
            @for (r of roles; track r) { <option [value]="r">{{ roleLabels[r] }}</option> }
          </select>
        </div>
        <div class="form-group">
          <label>Teléfono</label>
          <input class="input" [ngModel]="form().phone" (ngModelChange)="set('phone', $event)" name="phone" />
        </div>
      </div>

      <div class="grid grid-2">
        <div class="form-group">
          <label>Tipo de documento</label>
          <select class="select" [ngModel]="form().documentType" (ngModelChange)="set('documentType', $event)" name="docType">
            <option value="CC">Cédula</option>
            <option value="CE">Cédula extranjería</option>
            <option value="NIT">NIT</option>
            <option value="PASS">Pasaporte</option>
          </select>
        </div>
        <div class="form-group">
          <label>Número de documento</label>
          <input class="input" [ngModel]="form().documentNumber" (ngModelChange)="set('documentNumber', $event)" name="docNumber" />
        </div>
      </div>

      <div class="grid grid-2">
        <div class="form-group">
          <label>Dirección</label>
          <input class="input" [ngModel]="form().address" (ngModelChange)="set('address', $event)" name="address" />
        </div>
        <div class="form-group">
          <label>Ciudad</label>
          <input class="input" [ngModel]="form().city" (ngModelChange)="set('city', $event)" name="city" />
        </div>
      </div>

      <div class="form-group">
        <label class="check-label">
          <input type="checkbox" [checked]="form().active" (change)="set('active', $any($event.target).checked)" />
          Usuario activo
        </label>
      </div>

      <div class="flex gap-1 mt-2" style="justify-content: flex-end;">
        <button type="button" class="btn btn-outline" (click)="cancel.emit()">Cancelar</button>
        <button type="submit" class="btn btn-primary">{{ user ? 'Guardar cambios' : 'Crear usuario' }}</button>
      </div>
    </form>
  `,
  styles: [`
    .check-label { display: flex; align-items: center; gap: 0.5rem; cursor: pointer; font-weight: 500; color: var(--color-dark-soft); input { width: 18px; height: 18px; } }
  `]
})
export class UserFormComponent implements OnInit {
  @Input() user: User | null = null;
  @Output() saved = new EventEmitter<User>();
  @Output() cancel = new EventEmitter<void>();

  private users = inject(UserService);

  roles: Role[] = ['admin', 'trabajador', 'cliente'];
  roleLabels = ROLE_LABELS;

  form = signal({
    name: '', email: '', role: 'cliente' as Role,
    phone: '', documentType: 'CC' as 'CC' | 'CE' | 'NIT' | 'PASS', documentNumber: '',
    address: '', city: '', active: true
  });

  ngOnInit(): void {
    if (this.user) {
      const u = this.user;
      this.form.set({
        name: u.name, email: u.email, role: u.role,
        phone: u.phone ?? '', documentType: u.documentType ?? 'CC',
        documentNumber: u.documentNumber ?? '',
        address: u.address ?? '', city: u.city ?? '', active: u.active
      });
    }
  }

  set(key: string, value: any): void {
    this.form.update(f => ({ ...f, [key]: value }));
  }

  save(): void {
    const data = this.form();
    if (!data.name || !data.email) return;
    if (this.user) {
      const updated = this.users.update(this.user.id, data);
      if (updated) this.saved.emit(updated);
    } else {
      const created = this.users.create(data);
      this.saved.emit(created);
    }
  }
}
