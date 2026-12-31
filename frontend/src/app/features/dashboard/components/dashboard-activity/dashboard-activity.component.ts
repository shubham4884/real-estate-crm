import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';

@Component({
  selector: 'app-dashboard-activity',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatIconModule, MatListModule],
templateUrl: './dashboard-activity.component.html',
styleUrls: ['./dashboard-activity.component.scss'],})
export class DashboardActivityComponent {
  recentActivities: Array<{ title: string; description: string; icon: string; timestamp: string }> = [];
}
