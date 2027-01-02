import { Store } from '@ngrx/store';
import { logoutRequest } from '../../store/auth/auth.actions';
import { Component, OnInit, OnDestroy } from '@angular/core';
import { RouterOutlet, Router, NavigationEnd } from '@angular/router';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';
import { CommonModule } from '@angular/common';
import { filter, Subscription } from 'rxjs';
import { HeaderComponent } from './header/header.component';
import { SidebarComponent } from './sidebar/sidebar.component';
import { FooterComponent } from './footer/footer.component';
import { AuthService } from '../../core/services/auth.service';
import { LoadingService } from '../../shared/services/loading.service';
import { LoadingSpinnerComponent } from '../../shared/components/loading-spinner/loading-spinner.component';

@Component({
  selector: 'app-main-layout',
  standalone: false,
templateUrl: './main-layout.component.html',
styleUrls: ['./main-layout.component.scss'],})
export class MainLayoutComponent implements OnInit, OnDestroy {
  sidebarCollapsed = false;
  isAuthRoute = false;
  private routerSubscription?: Subscription;

  constructor(
    private router: Router,
    private store: Store,
    public loadingService: LoadingService
  ) {}

  ngOnInit(): void {
    this.routerSubscription = this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe((event: NavigationEnd) => {
      this.isAuthRoute = event.url.startsWith('/auth');
    });

    // Check initial route
    this.isAuthRoute = this.router.url.startsWith('/auth');
  }

  ngOnDestroy(): void {
    this.routerSubscription?.unsubscribe();
  }

  onToggleSidebar(collapsed: boolean): void {
    this.sidebarCollapsed = collapsed;
  }

  onLogout(): void {
    this.store.dispatch(logoutRequest());
  }
}
