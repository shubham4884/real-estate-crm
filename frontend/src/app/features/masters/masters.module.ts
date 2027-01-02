import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { SharedModule } from '../../shared/shared.module';
import { MasterListComponent } from './master-list.component';
import { MasterFormComponent } from './components/master-form/master-form.component';

const routes: Routes = [
  {
    path: '',
    component: MasterListComponent
  }
];

@NgModule({
  declarations: [
    MasterListComponent
  ],
  imports: [
    CommonModule,
    RouterModule.forChild(routes),
    SharedModule,
    MasterFormComponent
  ],
  exports: [RouterModule]
})
export class MastersModule { }
