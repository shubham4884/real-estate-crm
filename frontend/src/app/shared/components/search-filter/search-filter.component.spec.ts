import { SharedModule } from '../../../shared/shared.module';
import { TestBed } from '@angular/core/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatChipsModule } from '@angular/material/chips';
import { CommonModule } from '@angular/common';
import { RouterTestingModule } from '@angular/router/testing';
import { SearchFilterComponent } from './search-filter.component';

describe('SearchFilterComponent', () => {
  let component: SearchFilterComponent;
  let fixture: any;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        SharedModule,
        ReactiveFormsModule,
        MatFormFieldModule,
        MatInputModule,
        MatSelectModule,
        MatButtonModule,
        MatIconModule,
        MatDatepickerModule,
        MatNativeDateModule,
        MatChipsModule,
        CommonModule,
        RouterTestingModule,
        NoopAnimationsModule
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(SearchFilterComponent);
    component = fixture.componentInstance;
    component.config = {
      fields: [
        { key: 'name', label: 'Name', type: 'text', placeholder: 'Enter name' },
        { key: 'status', label: 'Status', type: 'select', options: [{ value: 'active', label: 'Active' }] }
      ],
      showSearch: true,
      searchPlaceholder: 'Search...',
      debounceTime: 300
    };
    fixture.detectChanges();
  });

  it('should create the search filter component', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize form from config', () => {
    expect(component.form).toBeDefined();
    expect(component.form.get('name')).toBeTruthy();
    expect(component.form.get('status')).toBeTruthy();
  });

  it('should build form controls for each field', () => {
    expect(component.form.get('name')?.value).toBe('');
    expect(component.form.get('status')?.value).toBe('');
  });

  it('should emit filter values on apply', () => {
    spyOn(component.filterChange, 'emit');
    component.form.get('name')?.setValue('Test');
    component.onApply();
    expect(component.filterChange.emit).toHaveBeenCalledWith({ name: 'Test' });
  });

  it('should emit search value on search', () => {
    spyOn(component.searchChange, 'emit');
    component.searchControl.setValue('search term');
    component.onSearch();
    expect(component.searchChange.emit).toHaveBeenCalledWith('search term');
  });

  it('should clear filters on clear', () => {
    spyOn(component.filterChange, 'emit');
    spyOn(component.searchChange, 'emit');
    spyOn(component.clearFilters, 'emit');
    component.form.get('name')?.setValue('Test');
    component.onClear();
    expect(component.filterChange.emit).toHaveBeenCalledWith({});
    expect(component.searchChange.emit).toHaveBeenCalledWith('');
    expect(component.clearFilters.emit).toHaveBeenCalled();
  });

  it('should check hasActiveFilters correctly', () => {
    expect(component.hasActiveFilters()).toBeFalse();
    component.form.get('name')?.setValue('Test');
    expect(component.hasActiveFilters()).toBeTrue();
  });
});
