import { Injectable, signal } from '@angular/core';

export type ToastKind = 'success' | 'info' | 'warning' | 'error';

export interface Toast {
  id: number;
  kind: ToastKind;
  message: string;
  title?: string;
}

@Injectable({ providedIn: 'root' })
export class NotificationService {
  private _toasts = signal<Toast[]>([]);
  readonly toasts = this._toasts.asReadonly();
  private nextId = 1;

  push(kind: ToastKind, message: string, title?: string, duration = 4000): void {
    const id = this.nextId++;
    const toast: Toast = { id, kind, message, title };
    this._toasts.set([...this._toasts(), toast]);
    setTimeout(() => this.dismiss(id), duration);
  }

  success(message: string, title?: string) { this.push('success', message, title); }
  info(message: string, title?: string) { this.push('info', message, title); }
  warn(message: string, title?: string) { this.push('warning', message, title); }
  error(message: string, title?: string) { this.push('error', message, title); }

  dismiss(id: number): void {
    this._toasts.set(this._toasts().filter(t => t.id !== id));
  }
}
