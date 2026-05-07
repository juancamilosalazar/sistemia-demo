import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { ROLE_LABELS, Role } from '../../core/models/role.model';
import { DEMO_COMPANY } from '../../core/models/company.model';
import { ToastsComponent } from '../../shared/components/toasts/toasts.component';
import { StorageService } from '../../core/services/storage.service';
import { NotificationService } from '../../core/services/notification.service';

interface NavItem {
  label: string;
  icon: string;
  path: string;
  roles: Role[];
  badge?: () => string | null;
}

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, RouterOutlet, ToastsComponent],
  templateUrl: './main-layout.component.html',
  styleUrl: './main-layout.component.scss'
})
export class MainLayoutComponent {
  auth = inject(AuthService);
  private storage = inject(StorageService);
  private notifications = inject(NotificationService);

  company = DEMO_COMPANY;
  roleLabels = ROLE_LABELS;
  sidebarOpen = signal(false);
  userMenuOpen = signal(false);

  user = this.auth.user;
  role = this.auth.role;

  navItems: NavItem[] = [
    { label: 'Dashboard', icon: '📊', path: '/app/dashboard', roles: ['admin', 'trabajador', 'cliente'] },
    { label: 'Catálogo', icon: '🛒', path: '/app/catalogo', roles: ['cliente'] },
    { label: 'Mis compras', icon: '🧾', path: '/app/mis-compras', roles: ['cliente'] },
    { label: 'Productos', icon: '📦', path: '/app/productos', roles: ['admin', 'trabajador'] },
    { label: 'Punto de venta', icon: '💳', path: '/app/pos', roles: ['admin', 'trabajador'] },
    { label: 'Ventas', icon: '🛍️', path: '/app/ventas', roles: ['admin', 'trabajador'] },
    { label: 'Facturación DIAN', icon: '🏛️', path: '/app/facturacion', roles: ['admin', 'trabajador'] },
    { label: 'Clientes', icon: '👥', path: '/app/clientes', roles: ['admin', 'trabajador'] },
    { label: 'Usuarios', icon: '🔐', path: '/app/usuarios', roles: ['admin'] },
    { label: 'Reportes', icon: '📈', path: '/app/reportes', roles: ['admin'] }
  ];

  visibleNav = computed(() => {
    const r = this.role();
    return r ? this.navItems.filter(n => n.roles.includes(r)) : [];
  });

  userInitial = computed(() => this.user()?.name?.[0] ?? '?');

  toggleSidebar(): void {
    this.sidebarOpen.update(v => !v);
  }

  closeSidebar(): void {
    this.sidebarOpen.set(false);
  }

  toggleUserMenu(): void {
    this.userMenuOpen.update(v => !v);
  }

  logout(): void {
    this.auth.logout();
  }

  resetDemo(): void {
    this.storage.reset();
    this.notifications.success('La demo fue restaurada al estado inicial. Vuelve a iniciar sesión.', 'Datos restaurados');
    setTimeout(() => this.auth.logout(), 1200);
  }
}
