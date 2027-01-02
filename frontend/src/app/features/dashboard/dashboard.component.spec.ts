import { TestBed } from '@angular/core/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { StoreModule, Store } from '@ngrx/store';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { RouterTestingModule } from '@angular/router/testing';
import { of } from 'rxjs';
import { AuthService } from '../../core/services/auth.service';
import { DashboardComponent } from './dashboard.component';
import { DashboardStatsComponent } from './components/dashboard-stats/dashboard-stats.component';
import { DashboardChartsComponent } from './components/dashboard-charts/dashboard-charts.component';
import { DashboardActivityComponent } from './components/dashboard-activity/dashboard-activity.component';
import { SharedModule } from '../../shared/shared.module';

describe('DashboardComponent', () => {
  let component: DashboardComponent;
  let fixture: any;
  let authService: jasmine.SpyObj<AuthService>;

  beforeEach(async () => {
    authService = jasmine.createSpyObj('AuthService', ['getCurrentUser']);

    await TestBed.configureTestingModule({
      imports: [
        DashboardComponent,
        CommonModule,
        MatButtonModule,
        MatIconModule,
        RouterTestingModule,
        NoopAnimationsModule,
        DashboardStatsComponent,
        DashboardChartsComponent,
        DashboardActivityComponent,
        SharedModule,
        StoreModule.forRoot({})
      ],
      providers: [
        { provide: AuthService, useValue: authService }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(DashboardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create the dashboard component', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize stats signal as null', () => {
    expect(component.stats()).toBeNull();
  });

  it('should expose currentUser getter from authService', () => {
    const user = { id: '1', firstName: 'Test', lastName: 'User', email: 'test@example.com',
      role: 'admin', isActive: true, permissions: [], createdAt: new Date(), updatedAt: new Date() };
    authService.getCurrentUser.and.returnValue(user);
    expect(component.currentUser).toEqual(user);
  });
});
