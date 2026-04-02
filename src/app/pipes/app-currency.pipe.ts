import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'appCurrency',
  standalone: true,
  pure: true
})
export class AppCurrencyPipe implements PipeTransform {
  transform(
    value: unknown,
    currency: string = 'INR',
    locale: string = 'en-IN',
    minFractionDigits: number = 2,
    maxFractionDigits: number = 2
  ): string {
    const amount = Number(value);
    const safeAmount = Number.isFinite(amount) ? amount : 0;

    try {
      return new Intl.NumberFormat(locale, {
        style: 'currency',
        currency,
        minimumFractionDigits: minFractionDigits,
        maximumFractionDigits: maxFractionDigits
      }).format(safeAmount);
    } catch {
      return `${safeAmount.toFixed(maxFractionDigits)} ${currency}`;
    }
  }
}
