import { Pipe, PipeTransform } from '@angular/core';

export interface StatusConfig {
  [key: string]: {
    label: string;
    color: 'primary' | 'accent' | 'warn' | 'default';
  };
}

@Pipe({
  name: 'statusBadge',
  standalone: false
})
export class StatusBadgePipe implements PipeTransform {
  transform(value: string | null | undefined, config: StatusConfig): { label: string; color: string } {
    if (!value) return { label: 'Unknown', color: 'default' };

    const statusConfig = config[value];
    if (statusConfig) {
      return { label: statusConfig.label, color: statusConfig.color };
    }

    // Default formatting: capitalize first letter, replace underscores with spaces
    const label = value
      .split('_')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(' ');

    return { label, color: 'default' };
  }
}