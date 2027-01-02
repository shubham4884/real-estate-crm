import { HttpErrorResponse, HttpRequest, HttpResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { Store } from '@ngrx/store';
import { Subject, of, throwError } from 'rxjs';
import { AuthInterceptor } from './auth.interceptor';
import { AuthService } from '../services/auth.service';
import { StorageService } from '../services/storage.service';
import { AuthResponse } from '../models/user.model';
import { logoutSuccess } from '../../store/auth/auth.actions';

describe('AuthInterceptor', () => {
  const denied = new HttpErrorResponse({ status: 401 });
  let interceptor: AuthInterceptor;
  let flight: Subject<AuthResponse>;
  let refreshToken: jasmine.Spy;
  let dispatch: jasmine.Spy;
  beforeEach(() => {
    flight = new Subject();
    refreshToken = jasmine.createSpy().and.returnValue(flight);
    dispatch = jasmine.createSpy();
    TestBed.configureTestingModule({ providers: [
      AuthInterceptor, { provide: Store, useValue: { dispatch } },
      { provide: AuthService, useValue: { refreshToken } },
      { provide: StorageService, useValue: { getAccessToken: () => 'old', logoutPending: () => false } }
    ] });
    interceptor = TestBed.inject(AuthInterceptor);
  });

  for (const outcome of ['success', 'failure', 'retry denied']) {
    it('settles both requests on ' + outcome, () => {
      const handle = jasmine.createSpy().and.callFake(req =>
        req.headers.get('Authorization') === 'Bearer new' && outcome === 'success'
          ? of(new HttpResponse()) : throwError(() => denied));
      let completed = 0;
      let errors = 0;
      for (const path of ['users', 'masters']) {
        interceptor.intercept(new HttpRequest('GET', '/api/v1/' + path), { handle })
          .subscribe({ complete: () => completed++, error: () => errors++ });
      }
      if (outcome === 'failure') flight.error(denied);
      else {
        flight.next({ accessToken: 'new', user: { permissions: [] } } as unknown as AuthResponse);
        flight.complete();
      }
      expect(refreshToken).toHaveBeenCalledTimes(1);
      expect(handle).toHaveBeenCalledTimes(outcome === 'failure' ? 2 : 4);
      expect(completed).toBe(outcome === 'success' ? 2 : 0);
      expect(errors).toBe(outcome === 'success' ? 0 : 2);
      expect(dispatch).toHaveBeenCalledTimes(1);
      if (outcome === 'failure') expect(dispatch).toHaveBeenCalledWith(logoutSuccess());
    });
  }

  it('sends logout credentials only to the local API and never refreshes recursively', () => {
    for (const path of ['/api/v1/auth/logout', '/api/v1/auth/refresh', 'https://example.org/api/v1/users']) {
      const handle = jasmine.createSpy().and.returnValue(throwError(() => denied));
      interceptor.intercept(new HttpRequest('GET', path), { handle }).subscribe({ error: () => {} });
      expect(handle.calls.first().args[0].headers.get('Authorization')).toBe(path.endsWith('logout') ? 'Bearer old' : null);
    }
    expect(refreshToken).not.toHaveBeenCalled();
  });
});
