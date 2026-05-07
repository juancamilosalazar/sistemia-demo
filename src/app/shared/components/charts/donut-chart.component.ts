import { Component, Input, computed, signal } from '@angular/core';

export interface DonutSlice {
  label: string;
  value: number;
  color?: string;
}

const DEFAULT_PALETTE = [
  '#96BBCE', '#2EAE7E', '#E4A34A', '#7A6FB0', '#D75A5A',
  '#4F89C4', '#E07A5F', '#81B29A', '#3D5A80', '#F2CC8F'
];

@Component({
  selector: 'app-donut-chart',
  standalone: true,
  template: `
    <div class="donut-chart">
      <div class="chart-area">
        <svg viewBox="0 0 200 200" class="chart">
          @if (slicesData().length === 0) {
            <circle cx="100" cy="100" r="80" fill="none" stroke="var(--color-gray-light)" stroke-width="28" />
          } @else {
            @for (s of slicesData(); track s.label; let i = $index) {
              <circle cx="100" cy="100" r="80" fill="none"
                      [attr.stroke]="s.color"
                      stroke-width="28"
                      [attr.stroke-dasharray]="s.dash"
                      [attr.stroke-dashoffset]="s.offset"
                      transform="rotate(-90 100 100)"
                      [class.active]="hovered() === i"
                      (mouseenter)="hovered.set(i)"
                      (mouseleave)="hovered.set(null)" />
            }
          }
          <text x="100" y="92" text-anchor="middle" font-size="13" fill="var(--color-gray-dark)">{{ centerLabel }}</text>
          <text x="100" y="118" text-anchor="middle" font-size="22" font-weight="700" fill="var(--color-dark)">
            {{ centerValue() }}
          </text>
        </svg>
      </div>

      <div class="legend">
        @for (s of slicesData(); track s.label; let i = $index) {
          <div class="legend-item"
               [class.active]="hovered() === i"
               (mouseenter)="hovered.set(i)"
               (mouseleave)="hovered.set(null)">
            <span class="dot" [style.background]="s.color"></span>
            <div class="info">
              <strong>{{ s.label }}</strong>
              <span class="muted">{{ formatValue(s.value) }} · {{ s.percent.toFixed(1) }}%</span>
            </div>
          </div>
        }
        @if (slicesData().length === 0) {
          <div class="muted">Sin datos</div>
        }
      </div>
    </div>
  `,
  styles: [`
    .donut-chart {
      display: grid;
      grid-template-columns: 200px 1fr;
      gap: 1.2rem;
      align-items: center;
    }
    .chart-area { position: relative; width: 200px; height: 200px; }
    .chart { width: 100%; height: 100%; }
    circle { transition: opacity var(--t-fast); cursor: pointer; }
    circle.active { opacity: 1; }
    svg:has(circle.active) circle:not(.active) { opacity: 0.35; }

    .legend { display: flex; flex-direction: column; gap: 0.45rem; }
    .legend-item {
      display: flex; align-items: center; gap: 0.6rem;
      padding: 0.4rem 0.6rem;
      border-radius: var(--radius-sm);
      cursor: pointer;
      transition: background var(--t-fast);
      &:hover, &.active { background: var(--color-gray-light); }
    }
    .dot {
      width: 12px; height: 12px;
      border-radius: 50%;
      flex-shrink: 0;
    }
    .info { flex: 1; min-width: 0; display: flex; flex-direction: column; }
    .info strong { font-size: 0.85rem; color: var(--color-dark); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .info .muted { font-size: 0.75rem; }

    @media (max-width: 540px) {
      .donut-chart { grid-template-columns: 1fr; justify-items: center; }
      .legend { width: 100%; }
    }
  `]
})
export class DonutChartComponent {
  @Input() set slices(v: DonutSlice[]) { this._slices.set(v ?? []); }
  @Input() centerLabel = 'Total';
  @Input() formatValue: (v: number) => string = (v) => String(v);
  @Input() formatCenter: ((v: number) => string) | null = null;

  private _slices = signal<DonutSlice[]>([]);
  hovered = signal<number | null>(null);

  // Circumference of r=80
  private CIRC = 2 * Math.PI * 80;

  total = computed(() => this._slices().reduce((s, x) => s + x.value, 0));

  centerValue = computed(() => {
    const t = this.total();
    if (this.formatCenter) return this.formatCenter(t);
    return this.formatValue(t);
  });

  slicesData = computed(() => {
    const total = this.total();
    if (total === 0) return [];
    let cumulative = 0;
    return this._slices().map((s, i) => {
      const fraction = s.value / total;
      const len = fraction * this.CIRC;
      const gap = this.CIRC - len;
      const dash = `${len} ${gap}`;
      const offset = -cumulative;
      cumulative += len;
      return {
        ...s,
        color: s.color ?? DEFAULT_PALETTE[i % DEFAULT_PALETTE.length],
        dash,
        offset,
        percent: fraction * 100
      };
    });
  });
}
