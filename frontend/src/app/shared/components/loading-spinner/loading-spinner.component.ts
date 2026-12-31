import { Component, Input } from '@angular/core';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-loading-spinner',
  standalone: false,
templateUrl: './loading-spinner.component.html',
styleUrls: ['./loading-spinner.component.scss'],})
export class LoadingSpinnerComponent {
  @Input() diameter = 40;
  @Input() strokeWidth = 4;
  @Input() color: 'primary' | 'accent' | 'warn' = 'primary';
  @Input() message = '';
  @Input() overlay = false;
  @Input() fullscreen = false;
}