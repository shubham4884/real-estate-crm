import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';

@Component({
  selector: 'app-employee-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatSlideToggleModule
  ],
  template: `
    <h2 mat-dialog-title>{{ isEdit ? 'Edit Employee' : 'Add New Employee' }}</h2>
    <form [formGroup]="employeeForm" (ngSubmit)="onSubmit()">
      <mat-dialog-content class="dialog-content">
        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Employee ID</mat-label>
          <input matInput formControlName="employeeId" required>
        </mat-form-field>

        <mat-form-field appearance="outline" class="full-width">
          <mat-label>First Name</mat-label>
          <input matInput formControlName="firstName" required>
        </mat-form-field>

        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Last Name</mat-label>
          <input matInput formControlName="lastName" required>
        </mat-form-field>

        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Email</mat-label>
          <input matInput type="email" formControlName="email" required>
        </mat-form-field>

        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Department</mat-label>
          <input matInput formControlName="department">
        </mat-form-field>

        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Position</mat-label>
          <input matInput formControlName="position">
        </mat-form-field>

        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Team</mat-label>
          <input matInput formControlName="team">
        </mat-form-field>

        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Manager ID</mat-label>
          <input matInput formControlName="managerId">
        </mat-form-field>

        <mat-slide-toggle formControlName="isActive">Active</mat-slide-toggle>
      </mat-dialog-content>
      <mat-dialog-actions align="end">
        <button mat-button type="button" (click)="dialogRef.close()">Cancel</button>
        <button mat-raised-button color="primary" type="submit" [disabled]="employeeForm.invalid">
          {{ isEdit ? 'Update' : 'Create' }}
        </button>
      </mat-dialog-actions>
    </form>
  `,
  styles: [`
    .full-width { width: 100%; margin-bottom: 8px; }
    .dialog-content { padding-top: 16px; display: flex; flex-direction: column; gap: 8px; }
  `]
})
export class EmployeeFormComponent implements OnInit {
  employeeForm!: FormGroup;
  isEdit = false;

  constructor(
    private fb: FormBuilder,
    public dialogRef: MatDialogRef<EmployeeFormComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { employee?: any }
  ) {
    this.isEdit = !!data?.employee;
  }

  ngOnInit(): void {
    this.employeeForm = this.fb.group({
      employeeId: [this.data?.employee?.employeeId || '', Validators.required],
      firstName: [this.data?.employee?.firstName || '', Validators.required],
      lastName: [this.data?.employee?.lastName || '', Validators.required],
      email: [this.data?.employee?.email || '', [Validators.required, Validators.email]],
      department: [this.data?.employee?.department || ''],
      position: [this.data?.employee?.position || ''],
      team: [this.data?.employee?.team || ''],
      managerId: [this.data?.employee?.managerId || ''],
      isActive: [this.data?.employee?.isActive !== undefined ? this.data.employee.isActive : true]
    });
  }

  onSubmit(): void {
    if (this.employeeForm.invalid) return;
    this.dialogRef.close(this.employeeForm.value);
  }
}
