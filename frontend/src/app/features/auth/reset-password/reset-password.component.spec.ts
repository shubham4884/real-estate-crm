import { TestBed } from '@angular/core/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { of } from 'rxjs';
import { ActivatedRoute } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { ToastService } from '../../../shared/services/toast.service';
import { ResetPasswordComponent } from './reset-password.component';
import { ReactiveFormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { CommonModule } from '@angular/common';
import { RouterTestingModule } from '@angular/router/testing';

describe('ResetPasswordComponent', () => {
  let component: ResetPasswordComponent;
  let fixture: any;
  let authService: jasmine.SpyObj<AuthService>;
  let toastService: jasmine.SpyObj<ToastService>;

  beforeEach(async () => {
    authService = jasmine.createSpyObj('AuthService', ['resetPassword']);
    toastService = jasmine.createSpyObj('ToastService', ['success', 'error']);

    await TestBed.configureTestingModule({
      imports: [
        ResetPasswordComponent,
        ReactiveFormsModule,
        MatCardModule,
        MatFormFieldModule,
        MatInputModule,
        MatButtonModule,
        MatIconModule,
        MatProgressSpinnerModule,
        CommonModule,
        RouterTestingModule,
        NoopAnimationsModule
      ],
      providers: [
        { provide: AuthService, useValue: authService },
        { provide: ToastService, useValue: toastService },
        { provide: ActivatedRoute, useValue: { snapshot: { queryParams: { token: 'valid-token' } } } }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ResetPasswordComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create the reset password component', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize reset form with password and confirmPassword fields', () => {
    expect(component.resetForm).toBeDefined();
    expect(component.resetForm.get('password')).toBeTruthy();
    expect(component.resetForm.get('confirmPassword')).toBeTruthy();
  });

  it('should require token to be present', () => {
    const route = TestBed.inject(ActivatedRoute);
    expect(component.resetToken).toBe('valid-token');
    expect(component.resetError).toBeFalse();
  });

  it('should set resetError when token is missing', () => {
    const route = TestBed.inject(ActivatedRoute);
    (route.snapshot as any).queryParams = {};
    fixture = TestBed.createComponent(ResetPasswordComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    expect(component.resetError).toBeTrue();
  });

  it('should call authService.resetPassword and show toast on submit', () => {
    authService.resetPassword.and.returnValue({ subscribe: (cb: any) => cb.next(null) });
    component.resetForm.setValue({ password: 'NewPass123', confirmPassword: 'NewPass123' });
    component.onSubmit();
    expect(authService.resetPassword).toHaveBeenCalledWith('valid-token', 'NewPass123');
    expect(toastService.success).toHaveBeenCalled();
  });

  it('should not call service when form is invalid', () => {
    component.resetForm.setValue({ password: 'short', confirmPassword: 'short' });
    component.onSubmit();
    expect(authService.resetPassword).not.toHaveBeenCalled();
  });
});
