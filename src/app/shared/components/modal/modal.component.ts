import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-modal',
  standalone: true,
  template: `
    @if (open) {
      <div class="modal-backdrop" (click)="close.emit()"></div>
      <div class="modal" [style.max-width.px]="maxWidth">
        <div class="modal-head">
          <h2>{{ title }}</h2>
          <button class="modal-close" (click)="close.emit()" aria-label="Cerrar">×</button>
        </div>
        <div class="modal-body">
          <ng-content></ng-content>
        </div>
      </div>
    }
  `,
  styles: [`
    .modal-backdrop {
      position: fixed; inset: 0; background: rgba(47, 53, 58, 0.45);
      backdrop-filter: blur(2px); z-index: 1000;
      animation: fade 0.2s ease;
    }
    .modal {
      position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%);
      background: var(--color-white); border-radius: var(--radius-lg);
      box-shadow: var(--shadow-lg); z-index: 1001;
      width: calc(100% - 2rem); max-height: 90vh; overflow: auto;
      animation: pop 0.25s cubic-bezier(0.16, 1, 0.3, 1);
    }
    .modal-head {
      display: flex; justify-content: space-between; align-items: center;
      padding: 1.1rem 1.4rem; border-bottom: 1px solid var(--color-gray-light);
      position: sticky; top: 0; background: var(--color-white); z-index: 1;
    }
    .modal-head h2 { margin: 0; font-size: 1.15rem; }
    .modal-close {
      width: 32px; height: 32px; border-radius: 50%; border: none; background: transparent;
      font-size: 1.5rem; line-height: 1; color: var(--color-gray-dark);
      transition: background var(--t-fast);
    }
    .modal-close:hover { background: var(--color-gray-light); color: var(--color-dark); }
    .modal-body { padding: 1.4rem; }
    @keyframes fade { from { opacity: 0; } to { opacity: 1; } }
    @keyframes pop { from { opacity: 0; transform: translate(-50%, -45%) scale(0.96); } to { opacity: 1; transform: translate(-50%, -50%) scale(1); } }
  `]
})
export class ModalComponent {
  @Input() open = false;
  @Input() title = '';
  @Input() maxWidth = 560;
  @Output() close = new EventEmitter<void>();
}
