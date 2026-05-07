import { Component, inject } from '@angular/core';
import { NotificationService } from '../../../core/services/notification.service';

@Component({
  selector: 'app-toasts',
  standalone: true,
  template: `
    <div class="toasts">
      @for (t of notifications.toasts(); track t.id) {
        <div class="toast" [class]="'toast-' + t.kind" (click)="notifications.dismiss(t.id)">
          <div class="toast-icon">
            @switch (t.kind) {
              @case ('success') { ✓ }
              @case ('info') { ℹ }
              @case ('warning') { ⚠ }
              @case ('error') { ✕ }
            }
          </div>
          <div class="toast-body">
            @if (t.title) { <strong>{{ t.title }}</strong> }
            <div>{{ t.message }}</div>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .toasts {
      position: fixed; top: 20px; right: 20px; z-index: 1100;
      display: flex; flex-direction: column; gap: 0.5rem; max-width: 380px;
    }
    .toast {
      background: var(--color-white);
      box-shadow: var(--shadow-md);
      border-radius: var(--radius-md);
      padding: 0.85rem 1rem;
      display: flex; gap: 0.7rem; align-items: flex-start;
      cursor: pointer;
      animation: slideIn 0.3s ease both;
      border-left: 4px solid var(--color-primary);
    }
    .toast-success { border-left-color: var(--color-success); }
    .toast-info { border-left-color: var(--color-info); }
    .toast-warning { border-left-color: var(--color-warning); }
    .toast-error { border-left-color: var(--color-danger); }
    .toast-icon {
      width: 22px; height: 22px; border-radius: 50%; flex-shrink: 0;
      display: grid; place-items: center;
      background: var(--color-gray-light); color: var(--color-dark);
      font-weight: bold; font-size: 0.85rem;
    }
    .toast-success .toast-icon { background: var(--color-success-soft); color: var(--color-success); }
    .toast-info .toast-icon { background: var(--color-info-soft); color: var(--color-info); }
    .toast-warning .toast-icon { background: var(--color-warning-soft); color: var(--color-warning); }
    .toast-error .toast-icon { background: var(--color-danger-soft); color: var(--color-danger); }
    .toast-body { font-size: 0.88rem; color: var(--color-dark); }
    .toast-body strong { display: block; margin-bottom: 0.15rem; }
    @keyframes slideIn { from { opacity: 0; transform: translateX(20px); } to { opacity: 1; transform: translateX(0); } }
    @media (max-width: 600px) {
      .toasts { left: 10px; right: 10px; top: 10px; max-width: none; }
    }
  `]
})
export class ToastsComponent {
  notifications = inject(NotificationService);
}
