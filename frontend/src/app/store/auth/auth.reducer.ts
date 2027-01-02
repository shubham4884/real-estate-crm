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
    initialized: true,
    isLoading: false,
    error: null,
    permissions: authResponse.user.permissions || [],
    roles: [authResponse.user.role],
  })),

  on(loginFailure, (state, { error }) => ({
    ...initialAuthState,
    initialized: true,
    isLoading: false,
    error,
    isAuthenticated: false,
    user: null,
  })),

  on(logoutRequest, (state) => ({
    ...state,
    isLoading: true,
  })),

  on(logoutSuccess, logoutFailure, () => ({ ...initialAuthState, initialized: true })),

  on(restoreSession, (state) => ({
    ...state,
    isLoading: true,
  })),

  on(restoreSessionSuccess, loadUserSuccess, (state, { user, permissions }) => ({
    ...state,
    user,
    isAuthenticated: true,
    initialized: true,
    isLoading: false,
    error: null,
    permissions,
    roles: [user.role],
  })),

  on(restoreSessionFailure, (state, { error }) => ({
    ...state,
    user: null,
    isAuthenticated: false,
    initialized: true,
    isLoading: false,
    error,
    permissions: [],
    roles: [],
  })),

  on(authError, (state, { error }) => ({
    ...state,
    error,
    initialized: true,
    isLoading: false,
  })),

  on(clearAuthError, (state) => ({
    ...state,
    error: null,
  }))
);
