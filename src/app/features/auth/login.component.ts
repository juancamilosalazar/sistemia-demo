import { Component, inject, signal, computed } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { StorageService } from '../../core/services/storage.service';
import { NotificationService } from '../../core/services/notification.service';
import { User } from '../../core/models/user.model';
import { Role, ROLE_LABELS, ROLE_DESCRIPTIONS } from '../../core/models/role.model';
import { DEMO_COMPANY } from '../../core/models/company.model';

@Component({
  selector: 'app-login',
  standalone: true,
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss'
})
export class LoginComponent {
  private auth = inject(AuthService);
  private storage = inject(StorageService);
  private notifications = inject(NotificationService);
  private router = inject(Router);

  company = DEMO_COMPANY;
  selectedRole = signal<Role | null>(null);
  selectedUserId = signal<string | null>(null);
  loading = signal(false);

  users = signal<User[]>(this.storage.getUsers());

  roles: Role[] = ['admin', 'trabajador', 'cliente'];
  roleLabels = ROLE_LABELS;
  roleDescriptions = ROLE_DESCRIPTIONS;

  filteredUsers = computed(() => {
    const r = this.selectedRole();
    return r ? this.users().filter(u => u.role === r && u.active) : [];
  });

  roleIcon(r: Role): string {
    return r === 'admin' ? '👑' : r === 'trabajador' ? '🧑‍💼' : '🛒';
  }

  selectRole(r: Role): void {
    this.selectedRole.set(r);
    this.selectedUserId.set(null);
  }

  selectUser(id: string): void {
    this.selectedUserId.set(id);
  }

  login(): void {
    const id = this.selectedUserId();
    if (!id) return;
    this.loading.set(true);
    setTimeout(() => {
      const ok = this.auth.loginAs(id);
      this.loading.set(false);
      if (ok) {
        const u = this.auth.user()!;
        this.notifications.success(`Bienvenido, ${u.name}`, 'Sesión iniciada');
        this.router.navigate(['/app/dashboard']);
      } else {
        this.notifications.error('No se pudo iniciar sesión');
      }
    }, 600);
  }

  resetData(): void {
    this.storage.reset();
    this.users.set(this.storage.getUsers());
    this.notifications.info('Datos demo restaurados al estado inicial.');
  }
}
