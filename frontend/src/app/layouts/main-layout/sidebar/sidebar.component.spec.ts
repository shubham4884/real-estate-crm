import { LayoutsModule } from '../../../layouts/layouts.module';
import { TestBed } from '@angular/core/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { StoreModule, Store } from '@ngrx/store';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatMenuModule } from '@angular/material/menu';
import { MatDividerModule } from '@angular/material/divider';
import { CommonModule } from '@angular/common';
import { RouterTestingModule } from '@angular/router/testing';
import { of } from 'rxjs';
import { SidebarComponent } from './sidebar.component';
import { authReducer } from '../../../store/auth/auth.reducer';
import { selectUser, selectIsAuthenticated } from '../../../store/auth/auth.selectors';

describe('SidebarComponent', () => {
  let component: SidebarComponent;
  let fixture: any;
  let store: Store;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        LayoutsModule,
        CommonModule,
        MatSidenavModule,
        MatListModule,
        MatIconModule,
        MatButtonModule,
        MatMenuModule,
        MatDividerModule,
        RouterTestingModule,
        NoopAnimationsModule,
        StoreModule.forRoot({ auth: authReducer })
      ]
    }).compileComponents();

    store = TestBed.inject(Store);
    spyOn(store, 'select').and.returnValue(of(undefined));

    fixture = TestBed.createComponent(SidebarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create the sidebar component', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize navigation items', () => {
    expect(component.navigationItems.length).toBeGreaterThan(0);
  });

  it('should default collapsed to false', () => {
    expect(component.collapsed).toBeFalse();
  });

  it('should return true for items without roles', () => {
    const item = { label: 'Test', icon: 'test', route: '/test' } as any;
    expect(component.hasAccess(item)).toBeTrue();
  });

  it('should toggle expand on item click', () => {
    const item = component.navigationItems[0];
    component.toggleExpand(item);
    expect(item.expanded).toBeTrue();
    component.toggleExpand(item);
    expect(item.expanded).toBeFalse();
  });
});
