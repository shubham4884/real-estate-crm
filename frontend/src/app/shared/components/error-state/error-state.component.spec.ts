import { SharedModule } from '../../../shared/shared.module';
import { TestBed } from '@angular/core/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { CommonModule } from '@angular/common';
import { ErrorStateComponent } from './error-state.component';

describe('ErrorStateComponent', () => {
  let component: ErrorStateComponent;
  let fixture: any;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        SharedModule,
        CommonModule,
        MatIconModule,
        MatButtonModule,
        NoopAnimationsModule
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ErrorStateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create the error state component', () => {
    expect(component).toBeTruthy();
  });

  it('should have default input values', () => {
    expect(component.icon).toBe('error_outline');
    expect(component.title).toBe('Something went wrong');
    expect(component.message).toBe('An unexpected error occurred. Please try again.');
    expect(component.details).toBe('');
    expect(component.showRetry).toBeTrue();
    expect(component.retryLabel).toBe('');
    expect(component.showGoBack).toBeFalse();
    expect(component.goBackLabel).toBe('');
    expect(component.centered).toBeTrue();
  });

  it('should accept custom input values', () => {
    component.icon = 'warning';
    component.title = 'Custom Error';
    component.message = 'Custom message';
    component.details = 'Error details';
    component.showRetry = false;
    component.retryLabel = 'Retry';
    component.showGoBack = true;
    component.goBackLabel = 'Back';
    component.centered = false;
    expect(component.icon).toBe('warning');
    expect(component.title).toBe('Custom Error');
    expect(component.message).toBe('Custom message');
    expect(component.details).toBe('Error details');
    expect(component.showRetry).toBeFalse();
    expect(component.retryLabel).toBe('Retry');
    expect(component.showGoBack).toBeTrue();
    expect(component.goBackLabel).toBe('Back');
    expect(component.centered).toBeFalse();
  });
});
