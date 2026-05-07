import { Component, Input, computed, signal } from '@angular/core';

export interface HeatCell {
  label: string;
  value: number;
}

/**
 * Mapa de calor 7×24 (hora x día de la semana) - útil para "horario más activo"
 */
@Component({
  selector: 'app-heatmap',
  standalone: true,
  template: `
    <div class="heat-wrap">
      <div class="heat-grid">
        <div></div>
        @for (h of hours; track h) {
          <div class="hour-label">{{ h }}h</div>
        }
        @for (d of days; track d; let dayIdx = $index) {
          <div class="day-label">{{ d }}</div>
          @for (h of hours; track h; let hourIdx = $index) {
            <div class="heat-cell"
                 [style.background]="cellColor(dayIdx, hourIdx)"
                 [title]="d + ' · ' + h + ':00 — ' + cellValue(dayIdx, hourIdx)"></div>
          }
        }
      </div>
      <div class="legend">
        <span class="muted small">Menos</span>
        <div class="scale">
          @for (i of [0,1,2,3,4]; track i) {
            <span [style.background]="scaleColor(i / 4)"></span>
          }
        </div>
        <span class="muted small">Más</span>
      </div>
    </div>
  `,
  styles: [`
    .heat-wrap { display: flex; flex-direction: column; gap: 0.6rem; overflow-x: auto; }
    .heat-grid {
      display: grid;
      grid-template-columns: 36px repeat(24, minmax(14px, 1fr));
      gap: 2px;
      min-width: 540px;
    }
    .hour-label, .day-label {
      font-size: 0.65rem;
      color: var(--color-gray-dark);
      text-align: center;
      display: grid; place-items: center;
    }
    .day-label { font-weight: 600; }
    .heat-cell {
      aspect-ratio: 1 / 1;
      border-radius: 2px;
      transition: transform var(--t-fast);
      cursor: pointer;
      &:hover { transform: scale(1.3); z-index: 1; box-shadow: var(--shadow-sm); }
    }
    .legend { display: flex; align-items: center; gap: 0.5rem; justify-content: flex-end; }
    .scale { display: flex; gap: 2px; }
    .scale span { width: 14px; height: 14px; border-radius: 2px; }
    .small { font-size: 0.72rem; }
  `]
})
export class HeatmapComponent {
  @Input() set values(v: number[][]) { this._values.set(v ?? []); }

  days = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
  hours = Array.from({ length: 24 }, (_, i) => i);

  private _values = signal<number[][]>([]);

  max = computed(() => {
    const vals = this._values();
    let m = 0;
    for (const row of vals) for (const v of row) if (v > m) m = v;
    return m || 1;
  });

  cellValue(d: number, h: number): number {
    const v = this._values();
    return v[d]?.[h] ?? 0;
  }

  cellColor(d: number, h: number): string {
    const intensity = this.cellValue(d, h) / this.max();
    return this.scaleColor(intensity);
  }

  scaleColor(intensity: number): string {
    if (intensity === 0) return 'var(--color-gray-light)';
    // Interpolar entre primary-soft y primary-dark
    const t = Math.max(0.15, Math.min(1, intensity));
    return `rgba(110, 154, 176, ${t.toFixed(2)})`;
  }
}
