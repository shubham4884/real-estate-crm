import { Component, inject, Input, Output, EventEmitter, OnInit } from '@angular/core';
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
      label: 'Administration',
      icon: 'admin_panel_settings',
      children: [
        { label: 'Users', icon: 'manage_accounts', route: '/admin/users', roles: [USER_ROLES.SUPER_ADMIN] },
        { label: 'Employees', icon: 'groups', route: '/admin/employees', roles: [USER_ROLES.SUPER_ADMIN, USER_ROLES.ADMIN] },
        { label: 'Master Data', icon: 'database', route: '/admin/masters', roles: [USER_ROLES.SUPER_ADMIN, USER_ROLES.ADMIN] }
      ],
      roles: [USER_ROLES.SUPER_ADMIN, USER_ROLES.ADMIN]
    }
  ];

  private readonly user = inject(Store).selectSignal(selectUser);

  constructor(private store: Store) {}

  ngOnInit(): void {
    this.user$ = this.store.select(selectUser);
    this.isAuthenticated$ = this.store.select(selectIsAuthenticated);
  }

  hasAccess(item: NavItem): boolean {
    const user = this.user();
    if (item.roles?.length && (!user || !item.roles.includes(user.role))) return false;
    if (item.children) return item.children.some(child => this.hasAccess(child));
    if (item.route?.startsWith('/admin/')) return !!user?.permissions.includes(item.route.slice(7) + ':view');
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
