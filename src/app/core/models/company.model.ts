export interface CompanyInfo {
  name: string;
  legalName: string;
  nit: string;
  address: string;
  city: string;
  country: string;
  phone: string;
  email: string;
  logo: string;
  dianResolution: string;
  dianRange: string;
  dianValidUntil: string;
  dianPrefix: string;
}

export const DEMO_COMPANY: CompanyInfo = {
  name: 'TiendaPro Demo',
  legalName: 'TiendaPro Comercializadora S.A.S.',
  nit: '901.234.567-8',
  address: 'Cra. 50 # 42-30',
  city: 'Rionegro, Antioquia',
  country: 'Colombia',
  phone: '+57 604 444 5566',
  email: 'contacto@tiendapro.demo',
  logo: '🛍️',
  dianResolution: 'No. 18764000123456',
  dianRange: '1 a 5.000',
  dianValidUntil: '2027-04-30',
  dianPrefix: 'SETP'
};
