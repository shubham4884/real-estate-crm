import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { SharedModule } from '../../../../shared/shared.module';

@Component({
  selector: 'app-dashboard-charts',
  standalone: true,
  imports: [CommonModule, SharedModule],
templateUrl: './dashboard-charts.component.html',
styleUrls: ['./dashboard-charts.component.scss'],})
export class DashboardChartsComponent {
  leadSources: Array<{ label: string; percentage: number }> = [];
  inventory: Array<{ label: string; count: number; percentage: number; color: string }> = [];
}
