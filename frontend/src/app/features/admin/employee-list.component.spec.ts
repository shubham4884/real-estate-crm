import { RouterTestingModule } from '@angular/router/testing';
import { StoreModule } from '@ngrx/store';
import { authReducer } from '../../store/auth/auth.reducer';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EmployeeListComponent } from './employee-list.component';
import { EmployeeService } from './services/employee.service';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { MatDialogModule } from '@angular/material/dialog';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { MatPaginatorModule } from '@angular/material/paginator';
import { SharedModule } from '../../shared/shared.module';
import { of } from 'rxjs';

describe('EmployeeListComponent', () => {
  let component: EmployeeListComponent;
  let fixture: ComponentFixture<EmployeeListComponent>;
  let employeeService: EmployeeService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [EmployeeListComponent],
      imports: [RouterTestingModule, NoopAnimationsModule, StoreModule.forRoot({auth: authReducer}), HttpClientTestingModule, MatDialogModule, MatSnackBarModule, MatPaginatorModule, SharedModule],
      providers: [EmployeeService]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(EmployeeListComponent);
    component = fixture.componentInstance;
    employeeService = TestBed.inject(EmployeeService);
    spyOn(employeeService, 'getEmployees').and.returnValue(of({
      success: true,
      data: {
        employees: [
          { _id: '1', employeeId: 'E101', firstName: 'John', lastName: 'Doe', email: 'john@test.com', department: 'Sales', position: 'Executive', isActive: true }
        ],
        total: 1
      }
    }));
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load employees on init', () => {
    expect(component.employees.length).toBe(1);
    expect(component.employees[0].employeeId).toBe('E101');
    expect(component.total).toBe(1);
  });

  it('should apply filter and reload', () => {
    component.applyFilter({ department: 'Sales' });
    expect(component.page).toBe(1);
  });

  it('should change page', () => {
    component.changePage(2);
    expect(component.page).toBe(2);
  });
});
