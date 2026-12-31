import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { SharedModule } from '../../shared/shared.module';
import { AuthService } from '../../core/services/auth.service';
import { DashboardStatsComponent } from './components/dashboard-stats/dashboard-stats.component';
import { DashboardChartsComponent } from './components/dashboard-charts/dashboard-charts.component';
import { DashboardActivityComponent } from './components/dashboard-activity/dashboard-activity.component';

export interface DashboardStats {
  totalLeads: number;
  totalRevenue: number;
  conversionRate: number;
  availableUnits: number;
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    SharedModule,
    DashboardStatsComponent,
    DashboardChartsComponent,
    DashboardActivityComponent
  ],
templateUrl: './dashboard.component.html',
styleUrls: ['./dashboard.component.scss'],})
export class DashboardComponent {
  // Dashboard APIs are not implemented yet. Keep the view honest until data
  // can be loaded from a real endpoint.
  stats = signal<DashboardStats | null>(null);

  constructor(private authService: AuthService) {}

  get currentUser() {
    return this.authService.getCurrentUser();
  }
}
