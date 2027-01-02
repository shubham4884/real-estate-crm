import { RouterTestingModule } from '@angular/router/testing';
import { StoreModule } from '@ngrx/store';
import { authReducer } from '../../store/auth/auth.reducer';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { UserListComponent } from './user-list.component';
import { UserService } from './services/user.service';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { MatDialogModule } from '@angular/material/dialog';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { MatPaginatorModule } from '@angular/material/paginator';
import { SharedModule } from '../../shared/shared.module';
import { of } from 'rxjs';

describe('UserListComponent', () => {
  let component: UserListComponent;
  let fixture: ComponentFixture<UserListComponent>;
  let userService: UserService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [UserListComponent],
      imports: [RouterTestingModule, NoopAnimationsModule, StoreModule.forRoot({auth: authReducer}), HttpClientTestingModule, MatDialogModule, MatSnackBarModule, MatPaginatorModule, SharedModule],
      providers: [UserService]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(UserListComponent);
    component = fixture.componentInstance;
    userService = TestBed.inject(UserService);
    spyOn(userService, 'getUsers').and.returnValue(of({
      success: true,
      data: {
        users: [
          { _id: '1', firstName: 'John', lastName: 'Doe', email: 'john@test.com', role: { name: 'admin' }, isActive: true }
        ],
        total: 1
      }
    }));
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load users on init', () => {
    expect(component.users.length).toBe(1);
    expect(component.users[0].firstName).toBe('John');
    expect(component.total).toBe(1);
  });

  it('should apply filter and reload', () => {
    component.applyFilter({ isActive: true });
    expect(component.page).toBe(1);
  });

  it('should change page', () => {
    component.changePage(2);
    expect(component.page).toBe(2);
  });
});
