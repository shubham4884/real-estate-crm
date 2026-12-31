import { Component, Input } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-empty-state',
  standalone: false,
templateUrl: './empty-state.component.html',
styleUrls: ['./empty-state.component.scss'],})
export class EmptyStateComponent {
  @Input() icon = 'inbox';
  @Input() title = 'No data available';
  @Input() message = 'There are no items to display at the moment.';
  @Input() actionLabel = '';
  @Input() actionRoute = '';
  @Input() actionIcon = '';
  @Input() centered = true;
}