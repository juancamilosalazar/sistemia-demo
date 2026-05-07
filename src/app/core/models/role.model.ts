export type Role = 'admin' | 'trabajador' | 'cliente';

export const ROLE_LABELS: Record<Role, string> = {
  admin: 'Administrador',
  trabajador: 'Empleado',
  cliente: 'Cliente'
};

export const ROLE_DESCRIPTIONS: Record<Role, string> = {
  admin: 'Acceso total: gestión de usuarios, productos, ventas, facturación electrónica y reportes.',
  trabajador: 'Punto de venta, manejo de inventario, generación de facturas y atención al cliente.',
  cliente: 'Catálogo de productos, historial de compras y descarga de facturas electrónicas.'
};
