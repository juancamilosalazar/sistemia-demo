import { Component, Input, computed, signal } from '@angular/core';

export interface BarItem {
  label: string;
  value: number;
  sublabel?: string;
  color?: string;
}

@Component({
  selector: 'app-horizontal-bar',
  standalone: true,
  template: `
    <div class="bar-list">
      @for (b of barsData(); track b.label; let i = $index) {
        <div class="bar-row" [style.animation-delay.ms]="i * 60">
          <div class="bar-head">
            <div class="bar-label">
              @if (showRank) { <span class="rank">#{{ i + 1 }}</span> }
              <span>{{ b.label }}</span>
              @if (b.sublabel) { <span class="muted small">· {{ b.sublabel }}</span> }
            </div>
            <div class="bar-value">{{ formatValue(b.value) }}</div>
          </div>
          <div class="bar-track">
            <div class="bar-fill"
                 [style.width.%]="b.percent"
                 [style.background]="b.color"></div>
          </div>
        </div>
      }
      @if (barsData().length === 0) {
        <div class="muted text-center" style="padding: 1rem">Sin datos</div>
      }
    </div>
  `,
  styles: [`
    .bar-list { display: flex; flex-direction: column; gap: 0.7rem; }
    .bar-row {
      animation: slide 0.4s ease both;
    }
    @keyframes slide {
      from { opacity: 0; transform: translateX(-8px); }
      to { opacity: 1; transform: translateX(0); }
    }
    .bar-head {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 0.35rem;
      gap: 0.5rem;
    }
    .bar-label {
      display: flex; align-items: center; gap: 0.5rem;
      font-size: 0.88rem;
      font-weight: 500;
      color: var(--color-dark);
      flex: 1; min-width: 0;
    }
    .bar-label > span:nth-child(2),
    .bar-label > span:not(.rank):not(.muted) {
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .rank {
      width: 22px; height: 22px;
      border-radius: 50%;
      background: var(--color-primary-soft);
      color: var(--color-primary-dark);
      display: grid; place-items: center;
      font-size: 0.7rem;
      font-weight: 700;
      flex-shrink: 0;
    }
    .small { font-size: 0.75rem; }
    .bar-value {
      font-weight: 700;
      font-size: 0.9rem;
      color: var(--color-dark);
      white-space: nowrap;
    }
    .bar-track {
      height: 10px;
      background: var(--color-gray-light);
      border-radius: 999px;
      overflow: hidden;
    }
    .bar-fill {
      height: 100%;
      background: var(--color-primary);
      border-radius: 999px;
      transition: width 0.6s cubic-bezier(0.16, 1, 0.3, 1);
    }
  `]
})
export class HorizontalBarComponent {
  @Input() set bars(v: BarItem[]) { this._bars.set(v ?? []); }
  @Input() formatValue: (v: number) => string = (v) => String(v);
  @Input() showRank = false;
  @Input() defaultColor = 'var(--color-primary)';

  private _bars = signal<BarItem[]>([]);

  barsData = computed(() => {
    const bars = this._bars();
    const max = Math.max(0, ...bars.map(b => b.value)) || 1;
    return bars.map(b => ({
      ...b,
      percent: (b.value / max) * 100,
      color: b.color ?? this.defaultColor
    }));
  });
}
