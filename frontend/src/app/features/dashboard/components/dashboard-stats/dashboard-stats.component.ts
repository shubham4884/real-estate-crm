import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { SharedModule } from '../../../../shared/shared.module';
import { DashboardStats } from '../../dashboard.component';

@Component({
  selector: 'app-dashboard-stats',
  standalone: true,
  imports: [CommonModule, SharedModule],
templateUrl: './dashboard-stats.component.html',
styleUrls: ['./dashboard-stats.component.scss'],})
export class DashboardStatsComponent {
  @Input() stats: DashboardStats | null = null;
}
