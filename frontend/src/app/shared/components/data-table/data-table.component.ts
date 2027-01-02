import { Component, Input, Output, EventEmitter, OnChanges, SimpleChanges } from '@angular/core';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatSortModule, Sort } from '@angular/material/sort';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatChipsModule } from '@angular/material/chips';
import { CommonModule } from '@angular/common';
import { SelectionModel } from '@angular/cdk/collections';

export interface ColumnConfig {
  key: string;
  header: string;
  type?: 'text' | 'date' | 'currency' | 'status' | 'actions' | 'checkbox' | 'custom';
  sortable?: boolean;
  width?: string;
  format?: (value: any, row: any) => string;
  statusConfig?: { [key: string]: { label: string; color: 'primary' | 'accent' | 'warn' } };
  actions?: Array<{
    label: string;
    icon: string;
    color?: 'primary' | 'accent' | 'warn';
    condition?: (row: any) => boolean;
    disabled?: boolean;
    onClick: (row: any, event: Event) => void;
  }>;
}

export interface TableConfig {
  columns: ColumnConfig[];
  selectable?: boolean;
  pagination?: boolean;
  pageSize?: number;
  pageSizeOptions?: number[];
  sorting?: boolean;
  loading?: boolean;
  emptyMessage?: string;
  trackBy?: (index: number, item: any) => any;
}

@Component({
  selector: 'app-data-table',
  standalone: false,
templateUrl: './data-table.component.html',
styleUrls: ['./data-table.component.scss'],})
export class DataTableComponent<T = any> implements OnChanges {
  @Input() config: TableConfig = { columns: [] };
  @Input() data: T[] = [];
  @Input() totalCount = 0;
  @Input() currentPage = 1;
  @Input() sortBy = '';
  @Input() sortOrder: 'asc' | 'desc' = 'asc';

  @Output() pageChange = new EventEmitter<{ page: number; limit: number }>();
  @Output() sortChange = new EventEmitter<{ sortBy: string; sortOrder: 'asc' | 'desc' }>();
  @Output() rowClick = new EventEmitter<T>();
  @Output() selectionChange = new EventEmitter<T[]>();

  dataSource = new MatTableDataSource<T>([]);
  selection = new SelectionModel<T>(true, []);
  displayedColumns: string[] = [];

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['config'] || changes['data']) {
      this.displayedColumns = this.config.columns.map(c => c.key);
      this.dataSource.data = this.data;
    }
  }

  getValue(row: any, key: string): any {
    return key.split('.').reduce((obj, k) => obj?.[k], row);
  }

  formatDate(value: any): string {
    if (!value) return '-';
    const date = new Date(value);
    return date.toLocaleDateString('en-GB');
  }

  formatCurrency(value: any): string {
    if (value === null || value === undefined) return '-';
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(value);
  }

  isAllSelected(): boolean {
    const numSelected = this.selection.selected.length;
    const numRows = this.dataSource.data.length;
    return numSelected === numRows;
  }

  masterToggle(): void {
    this.isAllSelected() ?
      this.selection.clear() :
      this.dataSource.data.forEach(row => this.selection.select(row));
    this.emitSelectionChange();
  }

  checkboxLabel(row?: T): string {
    if (!row) {
      return `${this.isAllSelected() ? 'deselect' : 'select'} all`;
    }
    return `${this.selection.isSelected(row) ? 'deselect' : 'select'} row`;
  }

  emitSelectionChange(): void {
    this.selectionChange.emit(this.selection.selected);
  }

  onRowClick(row: T): void {
    this.rowClick.emit(row);
  }

  onPageChange(event: PageEvent): void {
    this.pageChange.emit({ page: event.pageIndex + 1, limit: event.pageSize });
  }

  onSortChange(sort: Sort): void {
    if (sort.direction) {
      this.sortChange.emit({ sortBy: sort.active, sortOrder: sort.direction as 'asc' | 'desc' });
    }
  }

  onSortClick(key: string): void {
    const newOrder = this.sortBy === key && this.sortOrder === 'asc' ? 'desc' : 'asc';
    this.sortChange.emit({ sortBy: key, sortOrder: newOrder });
  }

  getSortIcon(key: string): string {
    if (this.sortBy !== key) return 'unfold_more';
    return this.sortOrder === 'asc' ? 'expand_less' : 'expand_more';
  }
}