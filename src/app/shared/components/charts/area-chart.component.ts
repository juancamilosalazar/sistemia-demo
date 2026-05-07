import {
  AfterViewInit, Component, ElementRef, Input, OnDestroy, ViewChild,
  computed, signal
} from '@angular/core';
import { CopPipe } from '../../pipes/cop.pipe';

export interface AreaPoint {
  label: string;
  value: number;
}

@Component({
  selector: 'app-area-chart',
  standalone: true,
  imports: [CopPipe],
  template: `
    <div #container class="area-chart" (mousemove)="onMove($event)" (mouseleave)="hover.set(null)">
      <svg [attr.viewBox]="'0 0 ' + W() + ' ' + H()" class="chart">
        <defs>
          <linearGradient [attr.id]="gradId" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="var(--color-primary)" stop-opacity="0.55" />
            <stop offset="100%" stop-color="var(--color-primary)" stop-opacity="0.05" />
          </linearGradient>
        </defs>

        <!-- Grid horizontal -->
        @for (y of yGridLines(); track y.value) {
          <line [attr.x1]="padL" [attr.x2]="W() - padR" [attr.y1]="y.y" [attr.y2]="y.y"
                stroke="var(--color-gray-light)" stroke-width="1" />
          <text [attr.x]="padL - 8" [attr.y]="y.y + 4" text-anchor="end"
                font-size="11" fill="var(--color-gray-dark)">{{ formatY(y.value) }}</text>
        }

        @if (areaPath()) {
          <path [attr.d]="areaPath()" [attr.fill]="'url(#' + gradId + ')'" />
        }
        @if (linePath()) {
          <path [attr.d]="linePath()" fill="none" stroke="var(--color-primary-dark)" stroke-width="2.5" stroke-linejoin="round" />
        }

        <!-- Eje X labels -->
        @for (p of points(); track p.x; let i = $index) {
          @if (showLabel(i)) {
            <text [attr.x]="p.x" [attr.y]="H() - 8" text-anchor="middle"
                  font-size="11" fill="var(--color-gray-dark)">{{ p.data.label }}</text>
          }
        }

        <!-- Hover indicator -->
        @if (hoverPoint(); as hp) {
          <line [attr.x1]="hp.svgX" [attr.x2]="hp.svgX" [attr.y1]="padT" [attr.y2]="H() - padB"
                stroke="var(--color-primary-dark)" stroke-width="1" stroke-dasharray="3 3" opacity="0.4" />
          <circle [attr.cx]="hp.svgX" [attr.cy]="hp.svgY" r="5" fill="var(--color-white)"
                  stroke="var(--color-primary-dark)" stroke-width="2.5" />
        }
      </svg>

      @if (hoverPoint(); as hp) {
        <div class="tooltip" [style.left.px]="hp.svgX" [style.top.px]="hp.svgY - 18">
          <strong>{{ hp.data.label }}</strong>
          <span>{{ hp.data.value | cop }}</span>
        </div>
      }
    </div>
  `,
  styles: [`
    .area-chart {
      position: relative;
      width: 100%;
      height: 260px;
      max-width: 100%;
    }
    .chart { width: 100%; height: 100%; display: block; }
    .tooltip {
      position: absolute;
      transform: translate(-50%, -100%);
      background: var(--color-dark);
      color: var(--color-white);
      padding: 0.4rem 0.7rem;
      border-radius: var(--radius-sm);
      font-size: 0.78rem;
      white-space: nowrap;
      pointer-events: none;
      box-shadow: var(--shadow-md);
      z-index: 2;
      strong { display: block; opacity: 0.7; font-weight: 500; font-size: 0.7rem; }
      span { font-weight: 700; }
      &::after {
        content: '';
        position: absolute;
        bottom: -4px; left: 50%; transform: translateX(-50%);
        width: 8px; height: 8px;
        background: var(--color-dark);
        rotate: 45deg;
      }
    }
  `]
})
export class AreaChartComponent implements AfterViewInit, OnDestroy {
  @Input() set data(v: AreaPoint[]) { this._data.set(v ?? []); }
  @Input() formatY: (v: number) => string = (v) => String(v);

  @ViewChild('container', { static: true }) container!: ElementRef<HTMLDivElement>;

  // Dimensiones reactivas — se actualizan cuando el contenedor cambia de tamaño,
  // así el viewBox coincide siempre con el tamaño en pixeles del SVG (1:1).
  W = signal(600);
  H = signal(260);

  padL = 52; padR = 18; padT = 14; padB = 28;

  readonly gradId = 'area-' + Math.random().toString(36).substring(2, 10);
  private _data = signal<AreaPoint[]>([]);
  hover = signal<{ svgX: number; svgY: number; data: AreaPoint } | null>(null);

  private resizeObserver?: ResizeObserver;

  ngAfterViewInit(): void {
    const el = this.container.nativeElement;
    this.resizeObserver = new ResizeObserver(entries => {
      for (const entry of entries) {
        const cr = entry.contentRect;
        if (cr.width > 0) this.W.set(Math.round(cr.width));
        if (cr.height > 0) this.H.set(Math.round(cr.height));
      }
    });
    this.resizeObserver.observe(el);
    // Set initial size synchronously
    const rect = el.getBoundingClientRect();
    if (rect.width > 0) this.W.set(Math.round(rect.width));
    if (rect.height > 0) this.H.set(Math.round(rect.height));
  }

  ngOnDestroy(): void {
    this.resizeObserver?.disconnect();
  }

  private innerW = computed(() => this.W() - this.padL - this.padR);
  private innerH = computed(() => this.H() - this.padT - this.padB);

  private maxValue = computed(() => {
    const data = this._data();
    if (data.length === 0) return 1;
    const max = Math.max(...data.map(d => d.value));
    return max === 0 ? 1 : max * 1.1;
  });

  points = computed(() => {
    const data = this._data();
    if (data.length === 0) return [];
    const max = this.maxValue();
    const innerW = this.innerW();
    const innerH = this.innerH();
    const stepX = data.length > 1 ? innerW / (data.length - 1) : 0;
    return data.map((d, i) => ({
      x: +(this.padL + i * stepX).toFixed(2),
      y: +(this.padT + innerH - (d.value / max) * innerH).toFixed(2),
      data: d
    }));
  });

  linePath = computed(() => {
    const pts = this.points();
    if (pts.length === 0) return '';
    // Suavizado con curvas de Bézier para que se vea más limpio
    if (pts.length === 1) return `M${pts[0].x},${pts[0].y}`;
    let d = `M${pts[0].x},${pts[0].y}`;
    for (let i = 1; i < pts.length; i++) {
      const p0 = pts[i - 1];
      const p1 = pts[i];
      const cpx = (p0.x + p1.x) / 2;
      d += ` C${cpx},${p0.y} ${cpx},${p1.y} ${p1.x},${p1.y}`;
    }
    return d;
  });

  areaPath = computed(() => {
    const line = this.linePath();
    if (!line) return '';
    const pts = this.points();
    const last = pts[pts.length - 1].x;
    const first = pts[0].x;
    const bottomY = this.H() - this.padB;
    return `${line} L${last},${bottomY} L${first},${bottomY} Z`;
  });

  yGridLines = computed(() => {
    const max = this.maxValue();
    const innerH = this.innerH();
    const lines: { value: number; y: number }[] = [];
    const steps = 4;
    for (let i = 0; i <= steps; i++) {
      const value = (max * i) / steps;
      const y = this.padT + innerH - (value / max) * innerH;
      lines.push({ value, y });
    }
    return lines;
  });

  showLabel(i: number): boolean {
    const total = this._data().length;
    if (total <= 8) return true;
    // Densidad adaptativa: ~1 etiqueta cada 80px
    const targetLabels = Math.max(4, Math.min(10, Math.floor(this.W() / 80)));
    const stride = Math.max(1, Math.ceil(total / targetLabels));
    return i % stride === 0 || i === total - 1;
  }

  hoverPoint = computed(() => this.hover());

  onMove(e: MouseEvent): void {
    const target = e.currentTarget as HTMLElement;
    const rect = target.getBoundingClientRect();
    const xPx = e.clientX - rect.left;
    const pts = this.points();
    if (pts.length === 0) return;
    // Como viewBox = tamaño real en px, los puntos ya están en px del contenedor
    let best = pts[0];
    let bestD = Math.abs(pts[0].x - xPx);
    for (const p of pts) {
      const d = Math.abs(p.x - xPx);
      if (d < bestD) { bestD = d; best = p; }
    }
    this.hover.set({ svgX: best.x, svgY: best.y, data: best.data });
  }
}
