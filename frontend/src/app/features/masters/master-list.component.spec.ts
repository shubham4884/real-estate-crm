import { RouterTestingModule } from '@angular/router/testing';
import { StoreModule } from '@ngrx/store';
import { authReducer } from '../../store/auth/auth.reducer';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MasterListComponent } from './master-list.component';
import { MasterService } from './services/master.service';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { MatDialogModule } from '@angular/material/dialog';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { SharedModule } from '../../shared/shared.module';
import { of } from 'rxjs';

describe('MasterListComponent', () => {
  let component: MasterListComponent;
  let fixture: ComponentFixture<MasterListComponent>;
  let masterService: MasterService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [MasterListComponent],
      imports: [RouterTestingModule, NoopAnimationsModule, StoreModule.forRoot({auth: authReducer}), HttpClientTestingModule, MatDialogModule, MatSnackBarModule, SharedModule],
      providers: [MasterService]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(MasterListComponent);
    component = fixture.componentInstance;
    masterService = TestBed.inject(MasterService);
    spyOn(masterService, 'getAllMasters').and.returnValue(of([
      { _id: '1', source: 'website', status: 'available', type: 'apartment', location: 'Downtown', amenities: ['Pool'] }
    ]));
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load masters on init', () => {
    expect(component.dataSource.length).toBe(1);
    expect(component.dataSource[0].source).toBe('website');
  });
});
