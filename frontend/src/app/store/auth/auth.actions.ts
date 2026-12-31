import { createAction, props } from '@ngrx/store';
import { User, AuthResponse } from '../../core/models/user.model';

export const loginRequest = createAction(
  '[Auth] Login Request',
  props<{ email: string; password: string }>()
);

export const loginSuccess = createAction(
  '[Auth] Login Success',
  props<{ authResponse: AuthResponse }>()
);

export const loginFailure = createAction(
  '[Auth] Login Failure',
  props<{ error: string }>()
);

export const logoutRequest = createAction('[Auth] Logout Request');

export const logoutSuccess = createAction('[Auth] Logout Success');

export const logoutFailure = createAction(
  '[Auth] Logout Failure',
  props<{ error: string }>()
);

export const restoreSession = createAction('[Auth] Restore Session');

export const restoreSessionSuccess = createAction(
  '[Auth] Restore Session Success',
  props<{ user: User; permissions: string[] }>()
);

export const restoreSessionFailure = createAction(
  '[Auth] Restore Session Failure',
  props<{ error: string }>()
);

export const loadUserSuccess = createAction(
  '[Auth] Load User Success',
  props<{ user: User; permissions: string[] }>()
);

export const authError = createAction(
  '[Auth] Auth Error',
  props<{ error: string }>()
);

export const clearAuthError = createAction('[Auth] Clear Auth Error');