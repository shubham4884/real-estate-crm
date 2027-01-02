import { AuthGuard } from '../../core/guards/auth.guard';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';

import { UserListComponent } from './user-list.component';
import { EmployeeListComponent } from './employee-list.component';

const routes: Routes = [
  { path: '', component: UserListComponent, canActivate: [AuthGuard], data: { permission: 'users:view', roles: ['super_admin'] } },
  { path: 'users', component: UserListComponent, canActivate: [AuthGuard], data: { permission: 'users:view', roles: ['super_admin'] } },
  { path: 'employees', component: EmployeeListComponent, canActivate: [AuthGuard], data: { permission: 'employees:view', roles: ['super_admin', 'admin'] } }
];

import { MatPaginatorModule } from '@angular/material/paginator';
import { SharedModule } from '../../shared/shared.module';

@NgModule({
  declarations: [UserListComponent, EmployeeListComponent],
  imports: [CommonModule, RouterModule.forChild(routes), MatPaginatorModule, SharedModule]
})
export class AdminModule {}
