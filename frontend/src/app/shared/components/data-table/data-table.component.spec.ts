import { SimpleChange } from '@angular/core';
import { SharedModule } from '../../../shared/shared.module';
import { TestBed } from '@angular/core/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { CommonModule } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatSortModule } from '@angular/material/sort';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatChipsModule } from '@angular/material/chips';
import { DataTableComponent } from './data-table.component';

describe('DataTableComponent', () => {
  let component: DataTableComponent;
  let fixture: any;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        SharedModule,
        CommonModule,
        MatTableModule,
        MatPaginatorModule,
        MatSortModule,
        MatCheckboxModule,
        MatIconModule,
        MatButtonModule,
        MatTooltipModule,
        MatChipsModule,
        NoopAnimationsModule
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(DataTableComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create the data table component', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize with empty data and columns', () => {
    expect(component.data).toEqual([]);
    expect(component.displayedColumns).toEqual([]);
  });

  it('should set columns from config', () => {
    component.config = {
      columns: [
        { key: 'name', header: 'Name', type: 'text' },
        { key: 'email', header: 'Email', type: 'text' }
      ]
    };
    component.data = [{ name: 'John', email: 'john@test.com' }];
    component.ngOnChanges({ data: new SimpleChange([], component.data, false) });
    expect(component.displayedColumns).toEqual(['name', 'email']);
    expect(component.dataSource.data).toEqual([{ name: 'John', email: 'john@test.com' }]);
  });

  it('should get nested value from row using dot notation', () => {
    const row = { address: { city: 'New York' } };
    expect(component.getValue(row, 'address.city')).toBe('New York');
  });

  it('should format date correctly', () => {
    expect(component.formatDate(null)).toBe('-');
    expect(component.formatDate('')).toBe('-');
  });

  it('should format currency correctly', () => {
    expect(component.formatCurrency(null)).toBe('-');
    expect(component.formatCurrency(undefined)).toBe('-');
  });

  it('should toggle master selection', () => {
    component.data = [{ id: 1 }, { id: 2 }];
    component.ngOnChanges({ data: new SimpleChange([], component.data, false) });
    component.masterToggle();
    expect(component.selection.selected.length).toBe(2);
    component.masterToggle();
    expect(component.selection.selected.length).toBe(0);
  });
});
