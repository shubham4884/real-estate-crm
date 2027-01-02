import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatSortModule } from '@angular/material/sort';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { SharedModule } from '../../shared/shared.module';
import { MasterService, MasterRecord } from './services/master.service';
import { MasterFormComponent } from './components/master-form/master-form.component';

@Component({
  selector: 'app-master-list',
  standalone: false,
  templateUrl: './master-list.component.html',
  styleUrls: ['./master-list.component.scss']
})
export class MasterListComponent implements OnInit {
  displayedColumns: string[] = ['source', 'status', 'type', 'location', 'amenities', 'actions'];
  dataSource: MasterRecord[] = [];
  isLoading = true;
  errorMessage: string | null = null;

  constructor(
    private masterService: MasterService,
    private dialog: MatDialog,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.loadMasters();
  }

  loadMasters(): void {
    this.isLoading = true;
    this.errorMessage = null;
    this.masterService.getAllMasters().subscribe({
      next: (data) => {
        this.dataSource = data;
        this.isLoading = false;
      },
      error: (err: any) => {
        this.errorMessage = 'Failed to load master data.';
        this.isLoading = false;
        console.error(err);
      }
    });
  }

  openAddDialog(): void {
    const dialogRef = this.dialog.open(MasterFormComponent, {
      width: '600px',
      data: {}
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.masterService.createMaster(result).subscribe({
          next: () => {
            this.snackBar.open('Master record created successfully', 'Close', { duration: 3000 });
            this.loadMasters();
          },
          error: (err: any) => {
            this.snackBar.open('Failed to create master record', 'Close', { duration: 3000 });
            console.error(err);
          }
        });
      }
    });
  }

  openEditDialog(master: MasterRecord): void {
    const dialogRef = this.dialog.open(MasterFormComponent, {
      width: '600px',
      data: { master }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.masterService.updateMaster(master._id, result).subscribe({
          next: () => {
            this.snackBar.open('Master record updated successfully', 'Close', { duration: 3000 });
            this.loadMasters();
          },
          error: (err: any) => {
            this.snackBar.open('Failed to update master record', 'Close', { duration: 3000 });
            console.error(err);
          }
        });
      }
    });
  }

  deleteMaster(master: MasterRecord): void {
    if (!confirm('Are you sure you want to delete this master record?')) return;

    this.masterService.deleteMaster(master._id).subscribe({
      next: () => {
        this.snackBar.open('Master record deleted successfully', 'Close', { duration: 3000 });
        this.loadMasters();
      },
      error: (err: any) => {
        this.snackBar.open('Failed to delete master record', 'Close', { duration: 3000 });
        console.error(err);
      }
    });
  }
}
