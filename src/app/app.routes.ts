import { Routes } from '@angular/router';
import { authGuard, roleGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'login' },
  {
    path: 'login',
    loadComponent: () =>
      import('./features/auth/login.component').then(m => m.LoginComponent)
  },
  {
    path: 'app',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./layouts/main-layout/main-layout.component').then(m => m.MainLayoutComponent),
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./features/dashboard/dashboard.component').then(m => m.DashboardComponent)
      },
      {
        path: 'productos',
        canActivate: [roleGuard('admin', 'trabajador')],
        loadComponent: () =>
          import('./features/products/product-list.component').then(m => m.ProductListComponent)
      },
      {
        path: 'pos',
        canActivate: [roleGuard('admin', 'trabajador')],
        loadComponent: () =>
          import('./features/sales/pos.component').then(m => m.PosComponent)
      },
      {
        path: 'ventas',
        canActivate: [roleGuard('admin', 'trabajador')],
        loadComponent: () =>
          import('./features/sales/sale-list.component').then(m => m.SaleListComponent)
      },
      {
        path: 'ventas/:id',
        canActivate: [roleGuard('admin', 'trabajador')],
        loadComponent: () =>
          import('./features/sales/sale-detail.component').then(m => m.SaleDetailComponent)
      },
      {
        path: 'facturacion',
        loadComponent: () =>
          import('./features/invoices/invoice-list.component').then(m => m.InvoiceListComponent)
      },
      {
        path: 'facturacion/:id',
        loadComponent: () =>
          import('./features/invoices/invoice-detail.component').then(m => m.InvoiceDetailComponent)
      },
      {
        path: 'clientes',
        canActivate: [roleGuard('admin', 'trabajador')],
        loadComponent: () =>
          import('./features/customers/customer-list.component').then(m => m.CustomerListComponent)
      },
      {
        path: 'usuarios',
        canActivate: [roleGuard('admin')],
        loadComponent: () =>
          import('./features/users/user-list.component').then(m => m.UserListComponent)
      },
      {
        path: 'reportes',
        canActivate: [roleGuard('admin')],
        loadComponent: () =>
          import('./features/reports/reports.component').then(m => m.ReportsComponent)
      },
      {
        path: 'catalogo',
        canActivate: [roleGuard('cliente')],
        loadComponent: () =>
          import('./features/catalog/catalog.component').then(m => m.CatalogComponent)
      },
      {
        path: 'mis-compras',
        canActivate: [roleGuard('cliente')],
        loadComponent: () =>
          import('./features/my-purchases/my-purchases.component').then(m => m.MyPurchasesComponent)
      }
    ]
  },
  { path: '**', redirectTo: 'login' }
];
