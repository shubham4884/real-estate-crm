import { SharedModule } from '../../../shared/shared.module';
import { TestBed } from '@angular/core/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { CommonModule } from '@angular/common';
import { RouterTestingModule } from '@angular/router/testing';
import { EmptyStateComponent } from './empty-state.component';

describe('EmptyStateComponent', () => {
  let component: EmptyStateComponent;
  let fixture: any;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        SharedModule,
        CommonModule,
        MatIconModule,
        MatButtonModule,
        RouterTestingModule,
        NoopAnimationsModule
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(EmptyStateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create the empty state component', () => {
    expect(component).toBeTruthy();
  });

  it('should have default input values', () => {
    expect(component.icon).toBe('inbox');
    expect(component.title).toBe('No data available');
    expect(component.message).toBe('There are no items to display at the moment.');
    expect(component.actionLabel).toBe('');
    expect(component.actionRoute).toBe('');
    expect(component.actionIcon).toBe('');
    expect(component.centered).toBeTrue();
  });

  it('should accept custom input values', () => {
    component.icon = 'folder';
    component.title = 'No leads';
    component.message = 'No leads found.';
    component.actionLabel = 'Add Lead';
    component.actionRoute = '/leads/add';
    component.actionIcon = 'add';
    component.centered = false;
    expect(component.icon).toBe('folder');
    expect(component.title).toBe('No leads');
    expect(component.message).toBe('No leads found.');
    expect(component.actionLabel).toBe('Add Lead');
    expect(component.actionRoute).toBe('/leads/add');
    expect(component.actionIcon).toBe('add');
    expect(component.centered).toBeFalse();
  });
});
