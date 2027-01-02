import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatPaginatorModule } from '@angular/material/paginator';
import { SharedModule } from '../../shared/shared.module';
import { EmployeeService } from './services/employee.service';
import { EmployeeFormComponent } from './components/employee-form/employee-form.component';

@Component({
  selector: 'app-employee-list',
  standalone: false,
  templateUrl: './employee-list.component.html',
  styleUrls: ['./employee-list.component.scss']
})
export class EmployeeListComponent implements OnInit {
  displayedColumns: string[] = ['employeeId', 'firstName', 'lastName', 'email', 'department', 'position', 'isActive', 'actions'];
  employees: any[] = [];
  isLoading = true;
  page = 1;
  limit = 10;
  total = 0;
  filters: any = {};

  constructor(
    private employeeService: EmployeeService,
    private dialog: MatDialog,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.loadEmployees();
  }

  loadEmployees(): void {
    this.isLoading = true;
    this.employeeService.getEmployees({ page: this.page, limit: this.limit, ...this.filters }).subscribe({
      next: (res: any) => {
        this.employees = res.data?.employees || [];
        this.total = res.data?.total || 0;
        this.isLoading = false;
      },
      error: () => {
        this.snackBar.open('Failed to load employees', 'Close', { duration: 3000 });
        this.isLoading = false;
      }
    });
  }

  openCreateDialog(): void {
    const dialogRef = this.dialog.open(EmployeeFormComponent, { width: '600px' });
    dialogRef.afterClosed().subscribe(result => {
      if (result) this.createEmployee(result);
    });
  }

  openEditDialog(employee: any): void {
    const dialogRef = this.dialog.open(EmployeeFormComponent, { width: '600px', data: { employee } });
    dialogRef.afterClosed().subscribe(result => {
      if (result) this.updateEmployee(employee._id || employee.id, result);
    });
  }

  createEmployee(data: any): void {
    this.employeeService.createEmployee(data).subscribe({
      next: () => { this.snackBar.open('Employee created successfully', 'Close', { duration: 3000 }); this.loadEmployees(); },
      error: () => { this.snackBar.open('Failed to create employee', 'Close', { duration: 3000 }); }
    });
  }

  updateEmployee(id: string, data: any): void {
    this.employeeService.updateEmployee(id, data).subscribe({
      next: () => { this.snackBar.open('Employee updated successfully', 'Close', { duration: 3000 }); this.loadEmployees(); },
      error: () => { this.snackBar.open('Failed to update employee', 'Close', { duration: 3000 }); }
    });
  }

  toggleActive(employee: any): void {
    const action = employee.isActive ? this.employeeService.deactivateEmployee : this.employeeService.activateEmployee;
    action.call(this.employeeService, employee._id || employee.id).subscribe({
      next: () => { this.snackBar.open(`Employee ${employee.isActive ? 'deactivated' : 'activated'}`, 'Close', { duration: 3000 }); this.loadEmployees(); },
      error: () => { this.snackBar.open('Failed to change employee status', 'Close', { duration: 3000 }); }
    });
  }

  changePage(page: number): void {
    this.page = page;
    this.loadEmployees();
  }

  applyFilter(filter: any): void {
    this.filters = filter;
    this.page = 1;
    this.loadEmployees();
  }
}
