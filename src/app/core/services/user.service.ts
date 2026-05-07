import { Injectable, signal, computed } from '@angular/core';
import { StorageService } from './storage.service';
import { User } from '../models/user.model';
import { Role } from '../models/role.model';

@Injectable({ providedIn: 'root' })
export class UserService {
  private _users = signal<User[]>([]);
  readonly users = this._users.asReadonly();
  readonly customers = computed(() => this._users().filter(u => u.role === 'cliente' && u.active));
  readonly staff = computed(() => this._users().filter(u => u.role !== 'cliente'));

  constructor(private storage: StorageService) {
    this._users.set(this.storage.getUsers());
  }

  refresh(): void { this._users.set(this.storage.getUsers()); }

  getById(id: string): User | undefined { return this._users().find(u => u.id === id); }
  byRole(role: Role): User[] { return this._users().filter(u => u.role === role); }

  create(input: Omit<User, 'id' | 'createdAt'>): User {
    const palette = ['#96BBCE', '#E4A34A', '#2EAE7E', '#4F89C4', '#D75A5A', '#7A6FB0'];
    const user: User = {
      ...input,
      id: 'u-' + Date.now().toString(36),
      createdAt: new Date().toISOString(),
      avatarColor: input.avatarColor ?? palette[Math.floor(Math.random() * palette.length)]
    };
    const next = [...this._users(), user];
    this._users.set(next);
    this.storage.setUsers(next);
    return user;
  }

  update(id: string, changes: Partial<User>): User | undefined {
    const next = this._users().map(u => (u.id === id ? { ...u, ...changes } : u));
    this._users.set(next);
    this.storage.setUsers(next);
    return next.find(u => u.id === id);
  }

  toggleActive(id: string): void {
    const u = this.getById(id);
    if (!u) return;
    this.update(id, { active: !u.active });
  }

  remove(id: string): void {
    const next = this._users().filter(u => u.id !== id);
    this._users.set(next);
    this.storage.setUsers(next);
  }
}
