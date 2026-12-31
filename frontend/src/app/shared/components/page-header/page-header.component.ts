import { Component, Input } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatToolbarModule } from '@angular/material/toolbar';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-page-header',
  standalone: false,
templateUrl: './page-header.component.html',
styleUrls: ['./page-header.component.scss'],})
export class PageHeaderComponent {
  @Input() title = '';
  @Input() subtitle = '';
  @Input() showBreadcrumb = true;
  @Input() actions: Array<{
    label: string;
    icon?: string;
    color?: 'primary' | 'accent' | 'warn';
    disabled?: boolean;
    onClick?: (event: Event) => void;
    routerLink?: string;
    tooltip?: string;
  }> = [];
}