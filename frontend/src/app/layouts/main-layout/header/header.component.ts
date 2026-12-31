import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatDividerModule } from '@angular/material/divider';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { selectUser, selectIsAuthenticated } from '../../../store/auth/auth.selectors';

@Component({
  selector: 'app-header',
  standalone: false,
templateUrl: './header.component.html',
styleUrls: ['./header.component.scss'],})
export class HeaderComponent implements OnInit {
  @Input() sidebarCollapsed = false;
  @Output() toggleSidebar = new EventEmitter<boolean>();
  @Output() logout = new EventEmitter<void>();

  unreadCount = 0;

  user$!: Observable<any>;
  isAuthenticated$!: Observable<boolean>;

  recentNotifications: Array<{ type: string; title: string; message: string; time: Date }> = [];

  constructor(private store: Store) {}

  ngOnInit(): void {
    this.user$ = this.store.select(selectUser);
    this.isAuthenticated$ = this.store.select(selectIsAuthenticated);
  }

  getNotificationIcon(type: string): string {
    switch (type) {
      case 'info': return 'info';
      case 'success': return 'check_circle';
      case 'warning': return 'warning';
      case 'error': return 'error';
      default: return 'notifications';
    }
  }

  markAllAsRead(): void {
    this.recentNotifications = [];
  }
}
