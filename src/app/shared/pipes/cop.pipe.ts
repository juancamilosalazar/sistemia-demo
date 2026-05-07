import { Pipe, PipeTransform } from '@angular/core';

@Pipe({ name: 'cop', standalone: true })
export class CopPipe implements PipeTransform {
  transform(value: number | null | undefined, withSymbol = true): string {
    if (value == null || isNaN(value as number)) return withSymbol ? '$ 0' : '0';
    const formatted = new Intl.NumberFormat('es-CO', {
      maximumFractionDigits: 0,
      minimumFractionDigits: 0
    }).format(Math.round(value));
    return withSymbol ? `$ ${formatted}` : formatted;
  }
}
