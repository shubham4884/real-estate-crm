import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MasterFormComponent } from './master-form.component';
import { ReactiveFormsModule } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';

describe('MasterFormComponent', () => {
  let component: MasterFormComponent;
  let fixture: ComponentFixture<MasterFormComponent>;
  let dialogRefSpy: jasmine.SpyObj<MatDialogRef<MasterFormComponent>>;

  beforeEach(async () => {
    dialogRefSpy = jasmine.createSpyObj('MatDialogRef', ['close']);

    await TestBed.configureTestingModule({
      imports: [
        MasterFormComponent,
        ReactiveFormsModule,
        MatDialogModule,
        NoopAnimationsModule,
        MatFormFieldModule,
        MatInputModule,
        MatSelectModule
      ],
      providers: [
        { provide: MatDialogRef, useValue: dialogRefSpy },
        { provide: MAT_DIALOG_DATA, useValue: {} }
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(MasterFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize form with default values', () => {
    expect(component.masterForm.get('source')?.value).toBe('website');
    expect(component.masterForm.get('status')?.value).toBe('available');
  });

  it('should close dialog with form value on submit', () => {
    component.masterForm.patchValue({
      source: 'referral',
      status: 'booked',
      type: 'villa',
      location: 'Suburbs',
      amenitiesStr: 'Gym, Spa'
    });
    component.onSubmit();
    expect(dialogRefSpy.close).toHaveBeenCalledWith({
      source: 'referral',
      status: 'booked',
      type: 'villa',
      location: 'Suburbs',
      amenities: ['Gym', 'Spa']
    });
  });
});
