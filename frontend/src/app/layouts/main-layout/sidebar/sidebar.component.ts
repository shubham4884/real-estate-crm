import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatMenuModule } from '@angular/material/menu';
import { MatDividerModule } from '@angular/material/divider';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { Observable, of } from 'rxjs';
import { selectUser, selectIsAuthenticated } from '../../../store/auth/auth.selectors';
import { USER_ROLES, PERMISSION_MODULES } from '../../../core/constants/app.constants';

interface NavItem {
  label: string;
  icon: string;
  route?: string;
  children?: NavItem[];
  roles?: string[];
  permissions?: { module: string; action: string }[];
  expanded?: boolean;
}

@Component({
  selector: 'app-sidebar',
  standalone: false,
templateUrl: './sidebar.component.html',
styleUrls: ['./sidebar.component.scss'],})
export class SidebarComponent implements OnInit {
  @Input() collapsed = false;
  @Output() toggleSidebar = new EventEmitter<boolean>();

  user$!: Observable<any>;
  isAuthenticated$!: Observable<boolean>;

  navigationItems: NavItem[] = [
    {
      label: 'Dashboard',
      icon: 'dashboard',
      route: '/dashboard',
      roles: [USER_ROLES.SUPER_ADMIN, USER_ROLES.ADMIN, USER_ROLES.SALES_MANAGER, USER_ROLES.SALES_EXECUTIVE]
    },
    {
      label: 'Leads',
      icon: 'person_add',
      route: '/leads',
      roles: [USER_ROLES.SUPER_ADMIN, USER_ROLES.ADMIN, USER_ROLES.SALES_MANAGER, USER_ROLES.SALES_EXECUTIVE]
    },
    {
      label: 'Customers',
      icon: 'people',
      route: '/customers',
      roles: [USER_ROLES.SUPER_ADMIN, USER_ROLES.ADMIN, USER_ROLES.SALES_MANAGER, USER_ROLES.SALES_EXECUTIVE]
    },
    {
      label: 'Properties',
      icon: 'apartment',
      route: '/properties',
      roles: [USER_ROLES.SUPER_ADMIN, USER_ROLES.ADMIN, USER_ROLES.SALES_MANAGER, USER_ROLES.SALES_EXECUTIVE]
    },
    {
      label: 'Follow-ups',
      icon: 'event_note',
      route: '/follow-ups',
      roles: [USER_ROLES.SUPER_ADMIN, USER_ROLES.ADMIN, USER_ROLES.SALES_MANAGER, USER_ROLES.SALES_EXECUTIVE]
    },
    {
      label: 'Site Visits',
      icon: 'location_on',
      route: '/site-visits',
      roles: [USER_ROLES.SUPER_ADMIN, USER_ROLES.ADMIN, USER_ROLES.SALES_MANAGER, USER_ROLES.SALES_EXECUTIVE]
    },
    {
      label: 'Bookings',
      icon: 'receipt_long',
      route: '/bookings',
      roles: [USER_ROLES.SUPER_ADMIN, USER_ROLES.ADMIN, USER_ROLES.SALES_MANAGER, USER_ROLES.SALES_EXECUTIVE]
    },
    {
      label: 'Administration',
      icon: 'admin_panel_settings',
      children: [
        { label: 'Users', icon: 'manage_accounts', route: '/admin/users', roles: [USER_ROLES.SUPER_ADMIN, USER_ROLES.ADMIN] },
        { label: 'Roles & Permissions', icon: 'security', route: '/admin/roles', roles: [USER_ROLES.SUPER_ADMIN] },
        { label: 'Employees', icon: 'groups', route: '/admin/employees', roles: [USER_ROLES.SUPER_ADMIN, USER_ROLES.ADMIN] },
        { label: 'Teams', icon: 'people_outline', route: '/admin/teams', roles: [USER_ROLES.SUPER_ADMIN, USER_ROLES.ADMIN] },
        { label: 'Master Data', icon: 'database', route: '/admin/masters', roles: [USER_ROLES.SUPER_ADMIN, USER_ROLES.ADMIN] }
      ],
      roles: [USER_ROLES.SUPER_ADMIN, USER_ROLES.ADMIN]
    },
    {
      label: 'Reports',
      icon: 'analytics',
      route: '/reports',
      roles: [USER_ROLES.SUPER_ADMIN, USER_ROLES.ADMIN, USER_ROLES.SALES_MANAGER]
    },
    {
      label: 'Audit Logs',
      icon: 'history',
      route: '/audit-logs',
      roles: [USER_ROLES.SUPER_ADMIN, USER_ROLES.ADMIN]
    }
  ];

  constructor(private store: Store) {}

  ngOnInit(): void {
    this.user$ = this.store.select(selectUser);
    this.isAuthenticated$ = this.store.select(selectIsAuthenticated);
  }

  hasAccess(item: NavItem): boolean {
    if (!item.roles || item.roles.length === 0) return true;
    return true;
  }

  toggleExpand(item: NavItem): void {
    if (this.collapsed) {
      this.toggleSidebar.emit(false);
    } else {
      item.expanded = !item.expanded;
    }
  }

  onNavClick(): void {
    if (this.collapsed) {
      this.toggleSidebar.emit(false);
    }
  }
}
