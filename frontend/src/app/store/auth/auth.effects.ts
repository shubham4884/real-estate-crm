import { inject, Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, map, concatMap, switchMap, tap, of } from 'rxjs';
import { AuthService } from '../../core/services/auth.service';
import { StorageService } from '../../core/services/storage.service';
import {
  loginRequest,
  loginSuccess,
  loginFailure,
  logoutRequest,
  logoutSuccess,
  logoutFailure,
  restoreSession,
  restoreSessionSuccess,
  restoreSessionFailure,
  loadUserSuccess,
  authError,
} from './auth.actions';

@Injectable()
export class AuthEffects {
  // Effects are initialized as class fields, so resolve dependencies before
  // those fields evaluate instead of relying on constructor parameter fields.
  private readonly actions$ = inject(Actions);
  private readonly authService = inject(AuthService);
  private readonly storageService = inject(StorageService);
  private readonly router = inject(Router);

  login$ = createEffect(() =>
    this.actions$.pipe(
      ofType(loginRequest),
      concatMap((action) =>
        this.authService.login(action.email, action.password).pipe(
          map((authResponse) => loginSuccess({ authResponse })),
          catchError((error) => {
            const message = error.error?.message || 'Login failed';
            return of(loginFailure({ error: message }));
          })
        )
      )
    )
  );

  navigateAfterLogin$ = createEffect(() =>
    this.actions$.pipe(
      ofType(loginSuccess),
      tap(() => this.router.navigate(['/dashboard']))
    ),
    { dispatch: false }
  );

  logout$ = createEffect(() =>
    this.actions$.pipe(
      ofType(logoutRequest),
      concatMap(() =>
        this.authService.logout().pipe(
          map(() => logoutSuccess()),
          catchError((error) => {
            const message = error.error?.message || 'Logout failed';
            return of(logoutFailure({ error: message }));
          })
        )
      )
    )
  );

  restoreSession$ = createEffect(() =>
    this.actions$.pipe(
      ofType(restoreSession),
      switchMap(() => {
        const user = this.storageService.getUser();
        const token = this.storageService.getAccessToken();

        if (!user || !token) {
          return of(restoreSessionFailure({ error: 'No session found' }));
        }

        return this.authService.getProfile().pipe(
          map((profileUser) => {
            const permissions = this.storageService.getPermissions();
            return loadUserSuccess({
              user: profileUser,
              permissions,
            });
          }),
          catchError((error) => {
            return of(restoreSessionFailure({ error: error.error?.message || 'Session restore failed' }));
          })
        );
      })
    )
  );

}
