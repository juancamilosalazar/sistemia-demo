export type ProductCategory = 'Ropa' | 'Electrónica' | 'Papelería' | 'Hogar' | 'Accesorios';

export interface Product {
  id: string;
  sku: string;
  name: string;
  description: string;
  category: ProductCategory;
  price: number;          // Precio de venta sin IVA
  cost: number;           // Costo
  iva: number;            // % IVA (0, 5, 19)
  stock: number;
  minStock: number;
  unit: string;           // unidad, par, caja, etc.
  image: string;          // emoji o url
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export const CATEGORIES: ProductCategory[] = ['Ropa', 'Electrónica', 'Papelería', 'Hogar', 'Accesorios'];
