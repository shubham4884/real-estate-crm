import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { UserService } from './user.service';

describe('UserService', () => {
  let service: UserService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [UserService]
    });
    service = TestBed.inject(UserService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  it('should get users', () => {
    service.getUsers({ page: 1 }).subscribe();
    const req = httpMock.expectOne((req) => req.url.includes('/api/v1/users'));
    expect(req.request.method).toBe('GET');
    req.flush({ success: true, data: { users: [], total: 0 } });
  });

  it('should create user', () => {
    const dummy = { email: 'test@test.com', password: '123', firstName: 'Test', lastName: 'User', role: 'admin' };
    service.createUser(dummy).subscribe();
    const req = httpMock.expectOne((req) => req.url.includes('/api/v1/users'));
    expect(req.request.method).toBe('POST');
    req.flush({ success: true, data: dummy });
  });
});
