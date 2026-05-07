import { Component, Input, computed, signal } from '@angular/core';

@Component({
  selector: 'app-sparkline',
  standalone: true,
  template: `
    <svg [attr.viewBox]="'0 0 ' + width + ' ' + height" class="sparkline" preserveAspectRatio="none">
      <defs>
        <linearGradient [attr.id]="gradId" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" [attr.stop-color]="color" stop-opacity="0.4" />
          <stop offset="100%" [attr.stop-color]="color" stop-opacity="0" />
        </linearGradient>
      </defs>
      @if (areaPath()) {
        <path [attr.d]="areaPath()" [attr.fill]="'url(#' + gradId + ')'" />
      }
      @if (linePath()) {
        <path [attr.d]="linePath()" fill="none" [attr.stroke]="color" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" />
      }
      @if (lastPoint()) {
        <circle [attr.cx]="lastPoint()!.x" [attr.cy]="lastPoint()!.y" r="3" [attr.fill]="color" />
      }
    </svg>
  `,
  styles: [`
    .sparkline { display: block; width: 100%; height: 100%; }
  `]
})
export class SparklineComponent {
  @Input() set data(v: number[]) { this._data.set(v ?? []); }
  @Input() color = 'var(--color-primary-dark)';
  @Input() width = 100;
  @Input() height = 32;

  readonly gradId = 'spark-' + Math.random().toString(36).substring(2, 10);
  private _data = signal<number[]>([]);

  private points = computed(() => {
    const data = this._data();
    if (data.length < 2) return [];
    const max = Math.max(...data);
    const min = Math.min(...data);
    const range = max - min || 1;
    const stepX = this.width / (data.length - 1);
    return data.map((v, i) => ({
      x: +(i * stepX).toFixed(2),
      y: +(this.height - ((v - min) / range) * (this.height - 4) - 2).toFixed(2)
    }));
  });

  linePath = computed(() => {
    const pts = this.points();
    if (pts.length === 0) return '';
    return pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x},${p.y}`).join(' ');
  });

  areaPath = computed(() => {
    const pts = this.points();
    if (pts.length === 0) return '';
    const line = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x},${p.y}`).join(' ');
    return `${line} L${pts[pts.length - 1].x},${this.height} L${pts[0].x},${this.height} Z`;
  });

  lastPoint = computed(() => {
    const pts = this.points();
    return pts.length ? pts[pts.length - 1] : null;
  });
}
