import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'phoneFormat',
  standalone: false
})
export class PhoneFormatPipe implements PipeTransform {
  transform(value: string | null | undefined, countryCode: string = 'IN'): string {
    if (!value) return '-';

    // Remove all non-digits
    const digits = value.replace(/\D/g, '');

    switch (countryCode) {
      case 'IN':
        return this.formatIndianPhone(digits);
      case 'US':
        return this.formatUSPhone(digits);
      default:
        return this.formatGenericPhone(digits);
    }
  }

  private formatIndianPhone(digits: string): string {
    // Indian format: +91 XXXXX XXXXX or +91 XXXX XXXXXXX
    if (digits.length === 10) {
      return `${digits.slice(0, 5)} ${digits.slice(5)}`;
    } else if (digits.length === 11 && digits.startsWith('0')) {
      return `0${digits.slice(1, 5)} ${digits.slice(5)}`;
    } else if (digits.length === 12 && digits.startsWith('91')) {
      return `+91 ${digits.slice(2, 7)} ${digits.slice(7)}`;
    }
    return digits;
  }

  private formatUSPhone(digits: string): string {
    // US format: (XXX) XXX-XXXX
    if (digits.length === 10) {
      return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
    } else if (digits.length === 11 && digits.startsWith('1')) {
      return `+1 (${digits.slice(1, 4)}) ${digits.slice(4, 7)}-${digits.slice(7)}`;
    }
    return digits;
  }

  private formatGenericPhone(digits: string): string {
    // Generic grouping
    if (digits.length <= 3) return digits;
    if (digits.length <= 6) return `${digits.slice(0, 3)} ${digits.slice(3)}`;
    if (digits.length <= 10) return `${digits.slice(0, 3)} ${digits.slice(3, 6)} ${digits.slice(6)}`;
    return `+${digits.slice(0, digits.length - 10)} ${digits.slice(-10, -7)} ${digits.slice(-7, -4)} ${digits.slice(-4)}`;
  }
}