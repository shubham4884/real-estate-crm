import { TestBed } from '@angular/core/testing';
import { MasterService } from './master.service';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';

describe('MasterService', () => {
  let service: MasterService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [MasterService]
    });
    service = TestBed.inject(MasterService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should fetch all masters', () => {
    const dummyMasters = [{ _id: '1', source: 'website', status: 'available' }];
    service.getAllMasters().subscribe(masters => {
      expect(masters.length).toBe(1);
      expect(masters).toEqual(dummyMasters);
    });
    const req = httpMock.expectOne((req) => req.url.includes('/api/v1/masters'));
    expect(req.request.method).toBe('GET');
    req.flush({ success: true, data: dummyMasters });
  });
});
