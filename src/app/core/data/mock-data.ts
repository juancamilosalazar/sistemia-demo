import { Product } from '../models/product.model';
import { User } from '../models/user.model';
import { Sale } from '../models/sale.model';
import { Invoice } from '../models/invoice.model';

const now = () => new Date().toISOString();
const daysAgo = (n: number) => {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString();
};

export const INITIAL_USERS: User[] = [
  {
    id: 'u-admin',
    name: 'Carlos Mejía',
    email: 'carlos.mejia@tiendapro.demo',
    role: 'admin',
    phone: '+57 310 555 0001',
    documentType: 'CC',
    documentNumber: '1.020.345.678',
    address: 'Cl. 32 # 50-12',
    city: 'Rionegro',
    active: true,
    createdAt: daysAgo(120),
    avatarColor: '#96BBCE'
  },
  {
    id: 'u-trab',
    name: 'Laura Gómez',
    email: 'laura.gomez@tiendapro.demo',
    role: 'trabajador',
    phone: '+57 320 555 0002',
    documentType: 'CC',
    documentNumber: '1.045.678.901',
    address: 'Cl. 40 # 38-22',
    city: 'La Ceja',
    active: true,
    createdAt: daysAgo(80),
    avatarColor: '#E4A34A'
  },
  {
    id: 'u-trab2',
    name: 'Miguel Restrepo',
    email: 'miguel.restrepo@tiendapro.demo',
    role: 'trabajador',
    phone: '+57 322 555 0003',
    documentType: 'CC',
    documentNumber: '1.078.234.118',
    address: 'Cra. 22 # 18-09',
    city: 'Marinilla',
    active: true,
    createdAt: daysAgo(45),
    avatarColor: '#2EAE7E'
  },
  {
    id: 'u-cli',
    name: 'Andrés Rojas',
    email: 'andres.rojas@correo.com',
    role: 'cliente',
    phone: '+57 311 555 0010',
    documentType: 'CC',
    documentNumber: '1.087.992.221',
    address: 'Cl. 18 # 24-15',
    city: 'Rionegro',
    active: true,
    createdAt: daysAgo(30),
    avatarColor: '#4F89C4'
  },
  {
    id: 'u-cli2',
    name: 'María Torres',
    email: 'maria.torres@correo.com',
    role: 'cliente',
    phone: '+57 311 555 0011',
    documentType: 'CC',
    documentNumber: '43.567.890',
    address: 'Cra. 60 # 30-44',
    city: 'El Retiro',
    active: true,
    createdAt: daysAgo(20),
    avatarColor: '#D75A5A'
  },
  {
    id: 'u-cli3',
    name: 'Distribuidora El Dorado S.A.S.',
    email: 'compras@eldorado.demo',
    role: 'cliente',
    phone: '+57 604 555 0044',
    documentType: 'NIT',
    documentNumber: '900.876.543-2',
    address: 'Autopista Medellín km 7',
    city: 'Rionegro',
    active: true,
    createdAt: daysAgo(60),
    avatarColor: '#7A6FB0'
  }
];

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'p-001', sku: 'ROP-001', name: 'Camiseta Polo Clásica',
    description: 'Camiseta tipo polo en algodón 100%, varios colores disponibles.',
    category: 'Ropa', price: 65000, cost: 32000, iva: 19, stock: 48, minStock: 10,
    unit: 'unidad', image: '👕', active: true, createdAt: daysAgo(90), updatedAt: daysAgo(7)
  },
  {
    id: 'p-002', sku: 'ROP-002', name: 'Pantalón Jean Slim',
    description: 'Jean tipo slim fit, mezclilla resistente y cómoda.',
    category: 'Ropa', price: 95000, cost: 48000, iva: 19, stock: 22, minStock: 8,
    unit: 'unidad', image: '👖', active: true, createdAt: daysAgo(85), updatedAt: daysAgo(5)
  },
  {
    id: 'p-003', sku: 'ROP-003', name: 'Zapatos Casuales Cuero',
    description: 'Zapatos casuales de cuero sintético, suela antideslizante.',
    category: 'Ropa', price: 145000, cost: 72000, iva: 19, stock: 15, minStock: 6,
    unit: 'par', image: '👞', active: true, createdAt: daysAgo(70), updatedAt: daysAgo(3)
  },
  {
    id: 'p-004', sku: 'ELE-001', name: 'Audífonos Bluetooth',
    description: 'Audífonos inalámbricos con cancelación de ruido y 20h de batería.',
    category: 'Electrónica', price: 189000, cost: 98000, iva: 19, stock: 30, minStock: 5,
    unit: 'unidad', image: '🎧', active: true, createdAt: daysAgo(60), updatedAt: daysAgo(2)
  },
  {
    id: 'p-005', sku: 'ELE-002', name: 'Cargador USB-C 20W',
    description: 'Cargador rápido USB-C compatible con iPhone, Android y tablets.',
    category: 'Electrónica', price: 45000, cost: 18000, iva: 19, stock: 5, minStock: 10,
    unit: 'unidad', image: '🔌', active: true, createdAt: daysAgo(50), updatedAt: daysAgo(1)
  },
  {
    id: 'p-006', sku: 'ELE-003', name: 'Mouse Inalámbrico Ergonómico',
    description: 'Mouse inalámbrico con sensor óptico y diseño ergonómico.',
    category: 'Electrónica', price: 75000, cost: 38000, iva: 19, stock: 18, minStock: 5,
    unit: 'unidad', image: '🖱️', active: true, createdAt: daysAgo(40), updatedAt: daysAgo(10)
  },
  {
    id: 'p-007', sku: 'PAP-001', name: 'Cuaderno Argollado 100 hojas',
    description: 'Cuaderno argollado universitario con 100 hojas cuadriculadas.',
    category: 'Papelería', price: 12000, cost: 5500, iva: 5, stock: 120, minStock: 30,
    unit: 'unidad', image: '📓', active: true, createdAt: daysAgo(110), updatedAt: daysAgo(15)
  },
  {
    id: 'p-008', sku: 'PAP-002', name: 'Bolígrafo Negro x12',
    description: 'Caja de 12 bolígrafos de tinta negra, escritura suave.',
    category: 'Papelería', price: 18000, cost: 8000, iva: 5, stock: 60, minStock: 20,
    unit: 'caja', image: '🖊️', active: true, createdAt: daysAgo(95), updatedAt: daysAgo(8)
  },
  {
    id: 'p-009', sku: 'ACC-001', name: 'Mochila Escolar',
    description: 'Mochila resistente con bolsillo para portátil, varios compartimentos.',
    category: 'Accesorios', price: 89000, cost: 45000, iva: 19, stock: 25, minStock: 6,
    unit: 'unidad', image: '🎒', active: true, createdAt: daysAgo(80), updatedAt: daysAgo(4)
  },
  {
    id: 'p-010', sku: 'HOG-001', name: 'Termo de Acero 750ml',
    description: 'Termo de acero inoxidable con conservación térmica 12 horas.',
    category: 'Hogar', price: 55000, cost: 28000, iva: 19, stock: 40, minStock: 10,
    unit: 'unidad', image: '🍵', active: true, createdAt: daysAgo(65), updatedAt: daysAgo(6)
  },
  {
    id: 'p-011', sku: 'HOG-002', name: 'Lámpara LED de Escritorio',
    description: 'Lámpara LED ajustable con 3 niveles de brillo y puerto USB.',
    category: 'Hogar', price: 78000, cost: 42000, iva: 19, stock: 12, minStock: 5,
    unit: 'unidad', image: '💡', active: true, createdAt: daysAgo(55), updatedAt: daysAgo(2)
  },
  {
    id: 'p-012', sku: 'HOG-003', name: 'Set Vasos de Vidrio x6',
    description: 'Set de 6 vasos de vidrio templado, capacidad 350ml.',
    category: 'Hogar', price: 42000, cost: 22000, iva: 19, stock: 3, minStock: 8,
    unit: 'set', image: '🥃', active: true, createdAt: daysAgo(35), updatedAt: daysAgo(1)
  }
];

const sampleSale = (
  id: string, num: string, customerId: string | null, customerName: string,
  sellerId: string, sellerName: string,
  items: { productId: string; sku: string; name: string; qty: number; price: number; iva: number }[],
  payment: 'efectivo' | 'tarjeta' | 'transferencia', day: number,
  invoiceId?: string
): Sale => {
  const saleItems = items.map(it => {
    const sub = it.qty * it.price;
    const ivaA = +(sub * (it.iva / 100)).toFixed(2);
    return {
      productId: it.productId, sku: it.sku, name: it.name,
      quantity: it.qty, unitPrice: it.price, ivaRate: it.iva,
      ivaAmount: ivaA, subtotal: sub, total: sub + ivaA
    };
  });
  const subtotal = saleItems.reduce((s, i) => s + i.subtotal, 0);
  const ivaTotal = saleItems.reduce((s, i) => s + i.ivaAmount, 0);
  return {
    id, number: num, customerId, customerName, sellerId, sellerName,
    items: saleItems, subtotal, ivaTotal, total: subtotal + ivaTotal,
    paymentMethod: payment, invoiceId, createdAt: daysAgo(day)
  };
};

/**
 * Generador determinístico de ventas distribuidas en los últimos 30 días.
 * Usa una semilla simple para producir siempre los mismos datos al inicializar la demo.
 */
function generateInitialSales(): Sale[] {
  const customers = [
    { id: 'u-cli', name: 'Andrés Rojas' },
    { id: 'u-cli2', name: 'María Torres' },
    { id: 'u-cli3', name: 'Distribuidora El Dorado S.A.S.' },
    { id: null as string | null, name: 'Consumidor Final' }
  ];
  const sellers = [
    { id: 'u-trab', name: 'Laura Gómez' },
    { id: 'u-trab2', name: 'Miguel Restrepo' },
    { id: 'u-admin', name: 'Carlos Mejía' }
  ];
  const productPool = INITIAL_PRODUCTS.map(p => ({
    productId: p.id, sku: p.sku, name: p.name, price: p.price, iva: p.iva
  }));
  const payments: Array<'efectivo' | 'tarjeta' | 'transferencia' | 'credito'> = [
    'efectivo', 'tarjeta', 'tarjeta', 'transferencia', 'efectivo', 'tarjeta', 'credito'
  ];

  // RNG determinístico (LCG)
  let seed = 13371337;
  const rand = () => {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  };
  const pick = <T>(arr: T[]): T => arr[Math.floor(rand() * arr.length)];

  const sales: Sale[] = [];
  const totalSales = 52;
  let saleNum = 1;

  for (let i = 0; i < totalSales; i++) {
    // Distribución: más ventas en días recientes (decay)
    const dayOffset = Math.floor(Math.pow(rand(), 1.6) * 30);
    const date = new Date();
    date.setDate(date.getDate() - dayOffset);
    date.setHours(8 + Math.floor(rand() * 11), Math.floor(rand() * 60), Math.floor(rand() * 60));

    const cust = pick(customers);
    const seller = pick(sellers);
    const itemCount = 1 + Math.floor(rand() * 4);
    const usedProducts = new Set<string>();
    const items = [];

    for (let j = 0; j < itemCount; j++) {
      let attempts = 0;
      let prod = pick(productPool);
      while (usedProducts.has(prod.productId) && attempts < 5) {
        prod = pick(productPool);
        attempts++;
      }
      usedProducts.add(prod.productId);

      const qty = 1 + Math.floor(rand() * (prod.price < 30000 ? 12 : prod.price < 80000 ? 4 : 2));
      const sub = qty * prod.price;
      const ivaA = +(sub * (prod.iva / 100)).toFixed(2);
      items.push({
        productId: prod.productId, sku: prod.sku, name: prod.name,
        quantity: qty, unitPrice: prod.price, ivaRate: prod.iva,
        ivaAmount: ivaA, subtotal: sub, total: sub + ivaA
      });
    }

    const subtotal = items.reduce((s, x) => s + x.subtotal, 0);
    const ivaTotal = items.reduce((s, x) => s + x.ivaAmount, 0);
    const total = subtotal + ivaTotal;
    const id = `s-${String(saleNum).padStart(3, '0')}`;
    const num = `SALE-${String(saleNum).padStart(4, '0')}`;
    const hasInvoice = rand() > 0.18; // 82% facturadas

    sales.push({
      id, number: num,
      customerId: cust.id,
      customerName: cust.name,
      sellerId: seller.id,
      sellerName: seller.name,
      items,
      subtotal, ivaTotal, total,
      paymentMethod: pick(payments),
      invoiceId: hasInvoice ? `i-${String(saleNum).padStart(3, '0')}` : undefined,
      createdAt: date.toISOString()
    });
    saleNum++;
  }

  // Ordenar por fecha descendente
  return sales.sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));
}

export const INITIAL_SALES: Sale[] = generateInitialSales();

const buildInvoiceFromSale = (sale: Sale, customer: User | undefined, consec: number): Invoice => {
  const fecha = sale.createdAt;
  return {
    id: sale.invoiceId ?? `i-${String(consec).padStart(3, '0')}`,
    number: `FE-${String(consec).padStart(4, '0')}`,
    saleId: sale.id,
    customerId: sale.customerId,
    customerName: sale.customerName,
    customerDoc: customer?.documentNumber ?? 'C.F.',
    customerEmail: customer?.email,
    items: sale.items,
    subtotal: sale.subtotal,
    ivaTotal: sale.ivaTotal,
    total: sale.total,
    paymentMethod: sale.paymentMethod,
    status: 'aceptada',
    issuedBy: sale.sellerName,
    issuedAt: fecha,
    dian: {
      cufe: generateMockCufe(),
      resolution: 'No. 18764000123456',
      resolutionRange: '1 a 5.000',
      prefix: 'SETP',
      consecutive: consec,
      validUntil: '2027-04-30',
      qrUrl: `https://catalogo-vpfe.dian.gov.co/document/searchqr?documentkey=${generateMockCufe()}`,
      xmlPreview: '',
      ambient: 'Habilitación',
      trackId: `TRK-${Math.floor(Math.random() * 1000000000)}`,
      acceptedAt: new Date(new Date(fecha).getTime() + 4500).toISOString(),
      responseMessage: 'Documento validado correctamente por la DIAN'
    }
  };
};

export function generateMockCufe(): string {
  const chars = 'abcdef0123456789';
  let s = '';
  for (let i = 0; i < 96; i++) s += chars[Math.floor(Math.random() * chars.length)];
  return s;
}

export const INITIAL_INVOICES: Invoice[] = (() => {
  const billable = INITIAL_SALES.filter(s => s.invoiceId);
  return billable
    .slice() // ordenado desc, así que vamos a invertir para asignar consecutivos cronológicos
    .reverse()
    .map((sale, idx) => {
      const customer = INITIAL_USERS.find(u => u.id === sale.customerId);
      const inv = buildInvoiceFromSale(sale, customer, idx + 1);
      // 90% aceptada, 7% rechazada, 3% en envío (no, mejor borrador) — para variedad en reportes
      const r = (idx * 31 + 7) % 100;
      if (r < 6) {
        inv.status = 'rechazada';
        inv.dian.responseMessage = 'Documento rechazado: receptor no responde. Reintentar.';
        inv.dian.acceptedAt = undefined;
      } else if (r < 10) {
        inv.status = 'borrador';
        inv.dian.responseMessage = 'Pendiente de envío a la DIAN.';
        inv.dian.acceptedAt = undefined;
      }
      return inv;
    });
})();
