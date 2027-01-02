import { User, AuthResponse } from '../../core/models/user.model';

export interface AuthState {
  initialized: boolean;
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  permissions: string[];
  roles: string[];
}

export const initialAuthState: AuthState = {
  initialized: false,
  user: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,
  permissions: [],
  roles: [],
};