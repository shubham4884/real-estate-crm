import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EmployeeFormComponent } from './employee-form.component';
import { ReactiveFormsModule } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';

describe('EmployeeFormComponent', () => {
  let component: EmployeeFormComponent;
  let fixture: ComponentFixture<EmployeeFormComponent>;
  let dialogRefSpy: jasmine.SpyObj<MatDialogRef<EmployeeFormComponent>>;

  beforeEach(async () => {
    dialogRefSpy = jasmine.createSpyObj('MatDialogRef', ['close']);

    await TestBed.configureTestingModule({
      imports: [
        EmployeeFormComponent,
        ReactiveFormsModule,
        MatDialogModule,
        NoopAnimationsModule,
        MatFormFieldModule,
        MatInputModule,
        MatSelectModule,
        MatSlideToggleModule
      ],
      providers: [
        { provide: MatDialogRef, useValue: dialogRefSpy },
        { provide: MAT_DIALOG_DATA, useValue: {} }
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(EmployeeFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize form with default values', () => {
    expect(component.employeeForm.get('isActive')?.value).toBe(true);
  });

  it('should be invalid when required fields are empty', () => {
    expect(component.employeeForm.invalid).toBeTrue();
  });

  it('should close dialog with form value on submit', () => {
    component.employeeForm.patchValue({
      employeeId: 'E102',
      firstName: 'Jane',
      lastName: 'Smith',
      email: 'jane@test.com',
      department: 'Sales',
      position: 'Manager',
      team: 'Team A',
      managerId: 'E101',
      isActive: true
    });
    component.onSubmit();
    expect(dialogRefSpy.close).toHaveBeenCalledWith({
      employeeId: 'E102',
      firstName: 'Jane',
      lastName: 'Smith',
      email: 'jane@test.com',
      department: 'Sales',
      position: 'Manager',
      team: 'Team A',
      managerId: 'E101',
      isActive: true
    });
  });
});
