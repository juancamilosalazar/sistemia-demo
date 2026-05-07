import { SaleItem, PaymentMethod } from './sale.model';

export type InvoiceStatus = 'borrador' | 'enviando' | 'aceptada' | 'rechazada';

export const INVOICE_STATUS_LABELS: Record<InvoiceStatus, string> = {
  borrador: 'Borrador',
  enviando: 'Enviando a DIAN',
  aceptada: 'Aceptada por DIAN',
  rechazada: 'Rechazada por DIAN'
};

export interface DianMeta {
  cufe: string;             // Código Único de Facturación Electrónica (mock)
  resolution: string;       // Resolución DIAN
  resolutionRange: string;  // Rango (ej: 1 a 5000)
  prefix: string;           // SETP, FE, etc.
  consecutive: number;
  validUntil: string;       // Vigencia de resolución
  qrUrl: string;            // URL QR (mock)
  xmlPreview: string;       // XML de muestra
  ambient: 'Producción' | 'Habilitación';
  trackId: string;
  acceptedAt?: string;
  responseMessage: string;
}

export interface Invoice {
  id: string;
  number: string;          // FE-0001
  saleId: string;
  customerId: string | null;
  customerName: string;
  customerDoc: string;
  customerEmail?: string;
  items: SaleItem[];
  subtotal: number;
  ivaTotal: number;
  total: number;
  paymentMethod: PaymentMethod;
  status: InvoiceStatus;
  dian: DianMeta;
  issuedBy: string;
  issuedAt: string;
}
