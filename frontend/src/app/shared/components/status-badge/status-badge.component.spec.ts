import { SharedModule } from '../../../shared/shared.module';
import { TestBed } from '@angular/core/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { MatChipsModule } from '@angular/material/chips';
import { CommonModule } from '@angular/common';
import { StatusBadgeComponent } from './status-badge.component';

describe('StatusBadgeComponent', () => {
  let component: StatusBadgeComponent;
  let fixture: any;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        SharedModule,
        CommonModule,
        MatChipsModule,
        NoopAnimationsModule
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(StatusBadgeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create the status badge component', () => {
    expect(component).toBeTruthy();
  });

  it('should have default input values', () => {
    expect(component.value).toBe('');
    expect(component.config).toEqual({});
  });

  it('should return Unknown for null value', () => {
    component.value = null;
    expect(component.getLabel()).toBe('Unknown');
  });

  it('should return Unknown for undefined value', () => {
    component.value = undefined;
    expect(component.getLabel()).toBe('Unknown');
  });

  it('should format value by capitalizing and replacing underscores', () => {
    component.value = 'lead_status';
    expect(component.getLabel()).toBe('Lead Status');
  });

  it('should return configured label when available', () => {
    component.config = { active: { label: 'Active', color: 'primary' } };
    component.value = 'active';
    expect(component.getLabel()).toBe('Active');
  });

  it('should return configured color when available', () => {
    component.config = { active: { label: 'Active', color: 'accent' } };
    component.value = 'active';
    expect(component.getColor()).toBe('accent');
  });

  it('should return primary color as default', () => {
    expect(component.getColor()).toBe('primary');
  });
});
