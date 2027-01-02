import { LayoutsModule } from '../../../layouts/layouts.module';
import { TestBed } from '@angular/core/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { StoreModule, Store } from '@ngrx/store';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatDividerModule } from '@angular/material/divider';
import { CommonModule } from '@angular/common';
import { RouterTestingModule } from '@angular/router/testing';
import { of } from 'rxjs';
import { HeaderComponent } from './header.component';
import { authReducer } from '../../../store/auth/auth.reducer';
import { selectUser, selectIsAuthenticated } from '../../../store/auth/auth.selectors';

describe('HeaderComponent', () => {
  let component: HeaderComponent;
  let fixture: any;
  let store: Store;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        LayoutsModule,
        CommonModule,
        MatToolbarModule,
        MatButtonModule,
        MatIconModule,
        MatMenuModule,
        MatDividerModule,
        RouterTestingModule,
        NoopAnimationsModule,
        StoreModule.forRoot({ auth: authReducer })
      ]
    }).compileComponents();

    store = TestBed.inject(Store);
    spyOn(store, 'select').and.returnValue(of(undefined));

    fixture = TestBed.createComponent(HeaderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create the header component', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize user$ and isAuthenticated$ observables', () => {
    expect(component.user$).toBeDefined();
    expect(component.isAuthenticated$).toBeDefined();
  });

  it('should default unreadCount to 0', () => {
    expect(component.unreadCount).toBe(0);
  });

  it('should return correct icon for notification type', () => {
    expect(component.getNotificationIcon('info')).toBe('info');
    expect(component.getNotificationIcon('success')).toBe('check_circle');
    expect(component.getNotificationIcon('warning')).toBe('warning');
    expect(component.getNotificationIcon('error')).toBe('error');
    expect(component.getNotificationIcon('unknown')).toBe('notifications');
  });

  it('should clear notifications on markAllAsRead', () => {
    component.recentNotifications = [{ type: 'info', title: 'Test', message: 'msg', time: new Date() }];
    component.markAllAsRead();
    expect(component.recentNotifications.length).toBe(0);
  });
});
