import { SharedModule } from '../../../shared/shared.module';
import { TestBed } from '@angular/core/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { CommonModule } from '@angular/common';
import { LoadingSpinnerComponent } from './loading-spinner.component';

describe('LoadingSpinnerComponent', () => {
  let component: LoadingSpinnerComponent;
  let fixture: any;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        SharedModule,
        CommonModule,
        MatProgressSpinnerModule,
        NoopAnimationsModule
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(LoadingSpinnerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create the loading spinner component', () => {
    expect(component).toBeTruthy();
  });

  it('should have default input values', () => {
    expect(component.diameter).toBe(40);
    expect(component.strokeWidth).toBe(4);
    expect(component.color).toBe('primary');
    expect(component.message).toBe('');
    expect(component.overlay).toBeFalse();
    expect(component.fullscreen).toBeFalse();
  });

  it('should accept custom input values', () => {
    component.diameter = 60;
    component.strokeWidth = 8;
    component.color = 'warn';
    component.message = 'Loading data...';
    component.overlay = true;
    component.fullscreen = true;
    expect(component.diameter).toBe(60);
    expect(component.strokeWidth).toBe(8);
    expect(component.color).toBe('warn');
    expect(component.message).toBe('Loading data...');
    expect(component.overlay).toBeTrue();
    expect(component.fullscreen).toBeTrue();
  });
});
