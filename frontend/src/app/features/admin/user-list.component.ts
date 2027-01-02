import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { SharedModule } from '../../shared/shared.module';
import { UserService } from './services/user.service';
import { UserFormComponent } from './components/user-form/user-form.component';

@Component({
  selector: 'app-user-list',
  standalone: false,
  templateUrl: './user-list.component.html',
  styleUrls: ['./user-list.component.scss']
})
export class UserListComponent implements OnInit {
  displayedColumns: string[] = ['firstName', 'lastName', 'email', 'role', 'isActive', 'actions'];
  users: any[] = [];
  isLoading = true;
  page = 1;
  limit = 10;
  total = 0;
  filters: any = {};

  constructor(
    private userService: UserService,
    private dialog: MatDialog,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers(): void {
    this.isLoading = true;
    this.userService.getUsers({ page: this.page, limit: this.limit, ...this.filters }).subscribe({
      next: (res: any) => {
        this.users = res.data?.users || [];
        this.total = res.data?.total || 0;
        this.isLoading = false;
      },
      error: () => {
        this.snackBar.open('Failed to load users', 'Close', { duration: 3000 });
        this.isLoading = false;
      }
    });
  }

  openCreateDialog(): void {
    const dialogRef = this.dialog.open(UserFormComponent, { width: '600px' });
    dialogRef.afterClosed().subscribe(result => {
      if (result) this.createUser(result);
    });
  }

  openEditDialog(user: any): void {
    const dialogRef = this.dialog.open(UserFormComponent, { width: '600px', data: { user } });
    dialogRef.afterClosed().subscribe(result => {
      if (result) this.updateUser(user._id || user.id, result);
    });
  }

  createUser(data: any): void {
    this.userService.createUser(data).subscribe({
      next: () => { this.snackBar.open('User created successfully', 'Close', { duration: 3000 }); this.loadUsers(); },
      error: () => { this.snackBar.open('Failed to create user', 'Close', { duration: 3000 }); }
    });
  }

  updateUser(id: string, data: any): void {
    this.userService.updateUser(id, data).subscribe({
      next: () => { this.snackBar.open('User updated successfully', 'Close', { duration: 3000 }); this.loadUsers(); },
      error: () => { this.snackBar.open('Failed to update user', 'Close', { duration: 3000 }); }
    });
  }

  toggleActive(user: any): void {
    const action = user.isActive ? this.userService.deactivateUser : this.userService.activateUser;
    action.call(this.userService, user._id || user.id).subscribe({
      next: () => { this.snackBar.open(`User ${user.isActive ? 'deactivated' : 'activated'}`, 'Close', { duration: 3000 }); this.loadUsers(); },
      error: () => { this.snackBar.open('Failed to change user status', 'Close', { duration: 3000 }); }
    });
  }

  changePage(page: number | any): void {
    const pageIndex = typeof page === 'number' ? page : page.pageIndex + 1;
    this.page = pageIndex;
    this.loadUsers();
  }

  changeLimit(limit: number): void {
    this.limit = limit;
    this.page = 1;
    this.loadUsers();
  }

  onSearch(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.applyFilter({ search: value });
  }

  applyFilter(filter: any): void {
    this.filters = filter;
    this.page = 1;
    this.loadUsers();
  }
}
