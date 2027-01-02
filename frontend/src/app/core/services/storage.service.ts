import { Injectable } from '@angular/core';
import { STORAGE_KEYS } from '../constants/app.constants';
import { User, AuthResponse } from '../models/user.model';

@Injectable({
  providedIn: 'root'
})
export class StorageService {
  private token: string | null = null;
  private user: User | null = null;

  constructor() {
    try {
      for (const key of [STORAGE_KEYS.ACCESS_TOKEN, STORAGE_KEYS.REFRESH_TOKEN, STORAGE_KEYS.USER, STORAGE_KEYS.PERMISSIONS]) {
        localStorage.removeItem(key);
      }
    } catch { /* Storage may be disabled. Authentication is memory-only. */ }
  }

  // A failed network logout cannot delete an HttpOnly cookie. Suppress automatic
  // restoration until the next explicit login in this browser.
  setLogoutPending(pending: boolean) {
    try {
      if (pending) localStorage.setItem('crm_logout_pending', '1');
      else localStorage.removeItem('crm_logout_pending');
    } catch { /* In-memory state still clears when storage is unavailable. */ }
  }

  logoutPending(): boolean {
    try { return localStorage.getItem('crm_logout_pending') === '1'; }
    catch { return false; }
  }

  getAccessToken() { return this.token; }
  getUser() { return this.user; }
  setUser(user: User) { this.user = user; }
  getPermissions() { return this.user?.permissions ?? []; }
  setAuthResponse(response: AuthResponse) {
    this.token = response.accessToken;
    this.user = response.user;
  }
  clearAuth() {
    this.token = null;
    this.user = null;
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
