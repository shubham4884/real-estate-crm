import { createReducer, on } from '@ngrx/store';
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
  clearAuthError,
} from './auth.actions';
import { initialAuthState, AuthState } from './auth.state';

export const authReducer = createReducer(
  initialAuthState,

  on(loginRequest, (state) => ({
    ...state,
    isLoading: true,
    error: null,
  })),

  on(loginSuccess, (state, { authResponse }) => ({
    ...state,
    user: authResponse.user,
    isAuthenticated: true,
    isLoading: false,
    error: null,
    permissions: authResponse.user.permissions || [],
    roles: [authResponse.user.role],
  })),

  on(loginFailure, (state, { error }) => ({
    ...state,
    isLoading: false,
    error,
    isAuthenticated: false,
    user: null,
  })),

  on(logoutRequest, (state) => ({
    ...state,
    isLoading: true,
  })),

  on(logoutSuccess, () => initialAuthState),

  on(logoutFailure, (state, { error }) => ({
    ...state,
    isLoading: false,
    error,
  })),

  on(restoreSession, (state) => ({
    ...state,
    isLoading: true,
  })),

  on(restoreSessionSuccess, (state, { user, permissions }) => ({
    ...state,
    user,
    isAuthenticated: true,
    isLoading: false,
    error: null,
    permissions,
    roles: [user.role],
  })),

  on(restoreSessionFailure, (state, { error }) => ({
    ...state,
    user: null,
    isAuthenticated: false,
    isLoading: false,
    error,
    permissions: [],
    roles: [],
  })),

  on(loadUserSuccess, (state, { user, permissions }) => ({
    ...state,
    user,
    isAuthenticated: true,
    permissions,
    roles: [user.role],
  })),

  on(authError, (state, { error }) => ({
    ...state,
    error,
    isLoading: false,
  })),

  on(clearAuthError, (state) => ({
    ...state,
    error: null,
  }))
);
