import { Role } from './role.model';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  phone?: string;
  documentType?: 'CC' | 'CE' | 'NIT' | 'PASS';
  documentNumber?: string;
  address?: string;
  city?: string;
  active: boolean;
  createdAt: string;
  avatarColor?: string;
}
