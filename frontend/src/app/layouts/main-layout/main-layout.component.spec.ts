import { LayoutsModule } from '../../layouts/layouts.module';
import { StoreModule } from '@ngrx/store';
import { authReducer } from '../../store/auth/auth.reducer';
import { TestBed } from '@angular/core/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';
import { CommonModule } from '@angular/common';
import { RouterTestingModule } from '@angular/router/testing';
import { HeaderComponent } from './header/header.component';
import { SidebarComponent } from './sidebar/sidebar.component';
import { FooterComponent } from './footer/footer.component';
import { LoadingSpinnerComponent } from '../../shared/components/loading-spinner/loading-spinner.component';
import { AuthService } from '../../core/services/auth.service';
import { LoadingService } from '../../shared/services/loading.service';
import { MainLayoutComponent } from './main-layout.component';

describe('MainLayoutComponent', () => {
  let component: MainLayoutComponent;
  let fixture: any;
  let authService: jasmine.SpyObj<AuthService>;
  let loadingService: jasmine.SpyObj<LoadingService>;

  beforeEach(async () => {
    authService = jasmine.createSpyObj('AuthService', ['logout']);
    loadingService = jasmine.createSpyObj('LoadingService', [''], { loading$: null });

    await TestBed.configureTestingModule({
      imports: [
        LayoutsModule, StoreModule.forRoot({ auth: authReducer }),
        CommonModule,
        MatSidenavModule,
        MatToolbarModule,
        RouterTestingModule,
        NoopAnimationsModule,

      ],
      providers: [
        { provide: AuthService, useValue: authService },
        { provide: LoadingService, useValue: loadingService }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(MainLayoutComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create the main layout component', () => {
    expect(component).toBeTruthy();
  });

  it('should default sidebarCollapsed to false', () => {
    expect(component.sidebarCollapsed).toBeFalse();
  });

  it('should default isAuthRoute to false', () => {
    expect(component.isAuthRoute).toBeFalse();
  });

  it('should toggle sidebar on onToggleSidebar', () => {
    component.onToggleSidebar(true);
    expect(component.sidebarCollapsed).toBeTrue();
    component.onToggleSidebar(false);
    expect(component.sidebarCollapsed).toBeFalse();
  });
});
