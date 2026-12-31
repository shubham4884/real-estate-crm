import { Component, Input } from '@angular/core';
import { MatChipsModule } from '@angular/material/chips';
import { CommonModule } from '@angular/common';

export interface StatusBadgeConfig {
  [key: string]: {
    label: string;
    color: 'primary' | 'accent' | 'warn' | 'default';
  };
}

@Component({
  selector: 'app-status-badge',
  standalone: false,
templateUrl: './status-badge.component.html',
styleUrls: ['./status-badge.component.scss'],})
export class StatusBadgeComponent {
  @Input() value: string | null | undefined = '';
  @Input() config: StatusBadgeConfig = {};

  getLabel(): string {
    if (!this.value) return 'Unknown';

    const statusConfig = this.config[this.value];
    if (statusConfig) {
      return statusConfig.label;
    }

    // Default formatting: capitalize first letter, replace underscores with spaces
    return this.value
      .split('_')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(' ');
  }

  getColor(): 'primary' | 'accent' | 'warn' {
    if (!this.value) return 'primary';

    const statusConfig = this.config[this.value];
    if (statusConfig) {
      return statusConfig.color as 'primary' | 'accent' | 'warn';
    }

    return 'primary';
  }
}