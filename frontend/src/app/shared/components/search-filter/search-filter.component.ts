import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatChipsModule } from '@angular/material/chips';
import { CommonModule } from '@angular/common';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';

export interface FilterField {
  key: string;
  label: string;
  type: 'text' | 'select' | 'date' | 'daterange' | 'number';
  options?: Array<{ value: string; label: string }>;
  placeholder?: string;
  multiple?: boolean;
}

export interface SearchFilterConfig {
  fields: FilterField[];
  showSearch?: boolean;
  searchPlaceholder?: string;
  debounceTime?: number;
}

@Component({
  selector: 'app-search-filter',
  standalone: false,
templateUrl: './search-filter.component.html',
styleUrls: ['./search-filter.component.scss'],})
export class SearchFilterComponent implements OnInit {
  @Input() config!: SearchFilterConfig;
  @Output() filterChange = new EventEmitter<any>();
  @Output() searchChange = new EventEmitter<string>();
  @Output() clearFilters = new EventEmitter<void>();

  form!: FormGroup;
  searchControl!: any;
  expanded = false;
  private debounceTimeMs = 300;

  constructor(private fb: FormBuilder) {
    this.searchControl = this.fb.control('');
  }

  ngOnInit(): void {
    this.debounceTimeMs = this.config.debounceTime || 300;
    this.buildForm();
    this.setupSearchDebounce();
  }

  buildForm(): void {
    const controls: any = {};
    this.config.fields.forEach(field => {
      if (field.type === 'daterange') {
        controls[field.key + '_start'] = this.fb.control('');
        controls[field.key + '_end'] = this.fb.control('');
      } else if (field.multiple) {
        controls[field.key] = this.fb.control([]);
      } else {
        controls[field.key] = this.fb.control('');
      }
    });
    this.form = this.fb.group(controls);
  }

  setupSearchDebounce(): void {
    this.searchControl.valueChanges.pipe(
      debounceTime(this.debounceTimeMs),
      distinctUntilChanged()
    ).subscribe((value: string) => {
      this.searchChange.emit(value || '');
    });
  }

  getControl(key: string) {
    const control = this.form.get(key);
    return control as ReturnType<FormBuilder['control']>;
  }

  onSearch(): void {
    this.searchChange.emit(this.searchControl.value || '');
  }

  clearSearch(): void {
    this.searchControl.setValue('');
    this.searchChange.emit('');
  }

  onApply(): void {
    const filters = this.getFilterValues();
    this.filterChange.emit(filters);
  }

  onClear(): void {
    this.form.reset();
    this.searchControl.setValue('');
    this.filterChange.emit({});
    this.searchChange.emit('');
    this.clearFilters.emit();
  }

  getFilterValues(): any {
    const values: any = {};
    this.config.fields.forEach(field => {
      if (field.type === 'daterange') {
        const start = this.form.get(field.key + '_start')?.value;
        const end = this.form.get(field.key + '_end')?.value;
        if (start || end) {
          values[field.key] = { start, end };
        }
      } else {
        const value = this.form.get(field.key)?.value;
        if (value !== null && value !== undefined && value !== '' && !(Array.isArray(value) && value.length === 0)) {
          values[field.key] = value;
        }
      }
    });
    return values;
  }

  hasActiveFilters(): boolean {
    return Object.keys(this.getFilterValues()).length > 0 || !!this.searchControl.value;
  }

  getActiveFilterChips(): Array<{ key: string; label: string }> {
    const chips: Array<{ key: string; label: string }> = [];
    const values = this.getFilterValues();

    this.config.fields.forEach(field => {
      if (field.type === 'daterange') {
        const range = values[field.key];
        if (range) {
          if (range.start) chips.push({ key: field.key + '_start', label: `${field.label} (from): ${this.formatDate(range.start)}` });
          if (range.end) chips.push({ key: field.key + '_end', label: `${field.label} (to): ${this.formatDate(range.end)}` });
        }
      } else {
        const value = values[field.key];
        if (value !== undefined) {
          if (Array.isArray(value)) {
            value.forEach(v => {
              const opt = field.options?.find(o => o.value === v);
              chips.push({ key: field.key, label: `${field.label}: ${opt?.label || v}` });
            });
          } else {
            const opt = field.options?.find(o => o.value === value);
            chips.push({ key: field.key, label: `${field.label}: ${opt?.label || value}` });
          }
        }
      }
    });

    if (this.searchControl.value) {
      chips.push({ key: 'search', label: `Search: "${this.searchControl.value}"` });
    }

    return chips;
  }

  removeFilter(key: string): void {
    if (key === 'search') {
      this.clearSearch();
    } else if (key.endsWith('_start') || key.endsWith('_end')) {
      const fieldKey = key.replace('_start', '').replace('_end', '');
      this.form.get(key)?.setValue('');
    } else {
      this.form.get(key)?.setValue(this.config.fields.find(f => f.key === key)?.multiple ? [] : '');
    }
    this.onApply();
  }

  toggleExpanded(): void {
    this.expanded = !this.expanded;
  }

  formatDate(date: Date | string): string {
    if (!date) return '';
    const d = new Date(date);
    return d.toLocaleDateString('en-GB');
  }
}