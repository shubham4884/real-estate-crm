import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { EmployeeService } from './employee.service';

describe('EmployeeService', () => {
  let service: EmployeeService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [EmployeeService]
    });
    service = TestBed.inject(EmployeeService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  it('should get employees', () => {
    service.getEmployees({ page: 1 }).subscribe();
    const req = httpMock.expectOne((req) => req.url.includes('/api/v1/employees'));
    expect(req.request.method).toBe('GET');
    req.flush({ success: true, data: { employees: [], total: 0 } });
  });

  it('should create employee', () => {
    const dummy = { employeeId: 'E101', firstName: 'John', lastName: 'Doe', email: 'john@test.com' };
    service.createEmployee(dummy).subscribe();
    const req = httpMock.expectOne((req) => req.url.includes('/api/v1/employees'));
    expect(req.request.method).toBe('POST');
    req.flush({ success: true, data: dummy });
  });
});
