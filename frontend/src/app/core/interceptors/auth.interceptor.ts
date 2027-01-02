import { Injectable } from '@angular/core';
import { HttpInterceptor, HttpRequest, HttpHandler, HttpEvent } from '@angular/common/http';
import { Store } from '@ngrx/store';
import { Observable, catchError, finalize, map, shareReplay, switchMap, tap, throwError } from 'rxjs';
import { API_CONFIG } from '../constants/app.constants';
import { StorageService } from '../services/storage.service';
import { AuthService } from '../services/auth.service';
import { loadUserSuccess, logoutSuccess } from '../../store/auth/auth.actions';

@Injectable()
export class AuthInterceptor implements HttpInterceptor {
  private flight?: Observable<string>;

  constructor(private auth: AuthService, private storage: StorageService, private store: Store) {}

  intercept(req: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    const base = API_CONFIG.BASE_URL + '/';
    const path = req.url.split('?')[0];
    if (!path.startsWith(base) || !new URL(path, location.origin).pathname.startsWith(base) ||
        ['auth/login', 'auth/refresh'].includes(path.slice(base.length))) return next.handle(req);

    const token = this.storage.getAccessToken();
    const send = (value: string) => next.handle(req.clone({ setHeaders: { Authorization: 'Bearer ' + value } }));
    if (!token) return next.handle(req);
    if (path === base + 'auth/logout') return send(token);

    return send(token).pipe(catchError(error => {
      const current = this.storage.getAccessToken();
      if (error.status !== 401 || !current || this.storage.logoutPending()) return throwError(() => error);
      if (current !== token) return send(current);
      return this.refresh().pipe(switchMap(send));
    }));
  }

  private refresh(): Observable<string> {
    return this.flight ??= this.auth.refreshToken().pipe(
      tap(({ user }) => this.store.dispatch(loadUserSuccess({ user, permissions: user.permissions }))),
      map(response => response.accessToken),
      catchError(error => {
        this.store.dispatch(logoutSuccess());
        return throwError(() => error);
      }),
      finalize(() => this.flight = undefined),
      shareReplay({ bufferSize: 1, refCount: false })
    );
  }
}
