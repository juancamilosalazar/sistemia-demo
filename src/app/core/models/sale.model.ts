export interface SaleItem {
  productId: string;
  sku: string;
  name: string;
  quantity: number;
  unitPrice: number;
  ivaRate: number;
  ivaAmount: number;
  subtotal: number;
  total: number;
}

export type PaymentMethod = 'efectivo' | 'tarjeta' | 'transferencia' | 'credito';

export const PAYMENT_LABELS: Record<PaymentMethod, string> = {
  efectivo: 'Efectivo',
  tarjeta: 'Tarjeta',
  transferencia: 'Transferencia',
  credito: 'Crédito'
};

export interface Sale {
  id: string;
  number: string;            // SALE-0001
  customerId: string | null;
  customerName: string;
  sellerId: string;
  sellerName: string;
  items: SaleItem[];
  subtotal: number;
  ivaTotal: number;
  total: number;
  paymentMethod: PaymentMethod;
  notes?: string;
  invoiceId?: string;        // si tiene factura electrónica generada
  createdAt: string;
}
