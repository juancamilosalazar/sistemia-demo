import { Injectable, computed, signal } from '@angular/core';
import { Router } from '@angular/router';
import { StorageService } from './storage.service';
import { User } from '../models/user.model';
import { Role } from '../models/role.model';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private _user = signal<User | null>(null);
  readonly user = this._user.asReadonly();
  readonly isAuthenticated = computed(() => this._user() !== null);
  readonly role = computed<Role | null>(() => this._user()?.role ?? null);

  constructor(private storage: StorageService, private router: Router) {
    this.restore();
  }

  private restore(): void {
    const id = this.storage.getSession();
    if (!id) return;
    const user = this.storage.getUsers().find(u => u.id === id) ?? null;
    this._user.set(user);
  }

  loginAs(userId: string): boolean {
    const user = this.storage.getUsers().find(u => u.id === userId);
    if (!user || !user.active) return false;
    this.storage.setSession(user.id);
    this._user.set(user);
    return true;
  }

  logout(): void {
    this.storage.clearSession();
    this._user.set(null);
    this.router.navigate(['/login']);
  }

  hasRole(...roles: Role[]): boolean {
    const r = this.role();
    return r ? roles.includes(r) : false;
  }
}
