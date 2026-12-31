import { Injectable } from '@angular/core';
import { STORAGE_KEYS } from '../constants/app.constants';
import { User, AuthResponse } from '../models/user.model';

@Injectable({
  providedIn: 'root'
})
export class StorageService {
  private isBrowser = typeof window !== 'undefined' && typeof localStorage !== 'undefined';

  setAccessToken(token: string): void {
    if (this.isBrowser) {
      localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, token);
    }
  }

  getAccessToken(): string | null {
    if (this.isBrowser) {
      return localStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);
    }
    return null;
  }

  setRefreshToken(token: string): void {
    if (this.isBrowser) {
      localStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, token);
    }
  }

  getRefreshToken(): string | null {
    if (this.isBrowser) {
      return localStorage.getItem(STORAGE_KEYS.REFRESH_TOKEN);
    }
    return null;
  }

  setUser(user: User): void {
    if (this.isBrowser) {
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
    }
  }

  getUser(): User | null {
    if (this.isBrowser) {
      const userData = localStorage.getItem(STORAGE_KEYS.USER);
      return userData ? JSON.parse(userData) : null;
    }
    return null;
  }

  setPermissions(permissions: string[]): void {
    if (this.isBrowser) {
      localStorage.setItem(STORAGE_KEYS.PERMISSIONS, JSON.stringify(permissions));
    }
  }

  getPermissions(): string[] {
    if (this.isBrowser) {
      const perms = localStorage.getItem(STORAGE_KEYS.PERMISSIONS);
      return perms ? JSON.parse(perms) : [];
    }
    return [];
  }

  setAuthResponse(authResponse: AuthResponse): void {
    this.setAccessToken(authResponse.accessToken);
    this.setUser(authResponse.user);
    this.setPermissions(authResponse.user.permissions || []);
  }

  clearAuth(): void {
    if (this.isBrowser) {
      localStorage.removeItem(STORAGE_KEYS.ACCESS_TOKEN);
      localStorage.removeItem(STORAGE_KEYS.REFRESH_TOKEN);
      localStorage.removeItem(STORAGE_KEYS.USER);
      localStorage.removeItem(STORAGE_KEYS.PERMISSIONS);
    }
  }

  isAuthenticated(): boolean {
    return !!this.getAccessToken();
  }

  hasPermission(module: string, action: string): boolean {
    const permissions = this.getPermissions();
    return permissions.includes(`${module}:${action}`);
  }

  hasAnyPermission(module: string, actions: string[]): boolean {
    return actions.some(action => this.hasPermission(module, action));
  }

  hasRole(role: string): boolean {
    const user = this.getUser();
    return user?.role === role;
  }

  hasAnyRole(roles: string[]): boolean {
    const user = this.getUser();
    return user ? roles.includes(user.role) : false;
  }
}
