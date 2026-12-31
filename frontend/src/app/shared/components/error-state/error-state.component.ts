import { Component, Input, Output, EventEmitter } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-error-state',
  standalone: false,
templateUrl: './error-state.component.html',
styleUrls: ['./error-state.component.scss'],})
export class ErrorStateComponent {
  @Input() icon = 'error_outline';
  @Input() title = 'Something went wrong';
  @Input() message = 'An unexpected error occurred. Please try again.';
  @Input() details = '';
  @Input() showRetry = true;
  @Input() retryLabel = '';
  @Input() showGoBack = false;
  @Input() goBackLabel = '';
  @Input() centered = true;

  @Output() onRetry = new EventEmitter<void>();
  @Output() onGoBack = new EventEmitter<void>();
}