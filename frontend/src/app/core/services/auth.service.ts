import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, throwError, tap, map } from 'rxjs';
import { ConfigService } from './config.service';
import { StorageService } from './storage.service';
import { User, LoginCredentials, AuthResponse, ApiResponse, JwtPayload } from '../models/user.model';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  constructor(
    private http: HttpClient,
    private configService: ConfigService,
    private storageService: StorageService
  ) {}

  login(email: string, password: string): Observable<AuthResponse> {
    const credentials: LoginCredentials = { email, password };
    return this.http.post<ApiResponse<AuthResponse>>(
      this.configService.getAuthUrl('LOGIN'),
      credentials,
      { withCredentials: true }
    ).pipe(
      map(response => response.data),
      tap(response => {
        this.storageService.setAuthResponse(response);
      }),
      catchError(error => {
        this.storageService.clearAuth();
        return throwError(() => error);
      })
    );
  }

  logout(): Observable<void> {
    return this.http.post<ApiResponse<null>>(
      this.configService.getAuthUrl('LOGOUT'),
      {},
      { withCredentials: true }
    ).pipe(
      map(() => undefined),
      tap(() => {
        this.storageService.clearAuth();
      }),
      catchError(error => {
        this.storageService.clearAuth();
        return throwError(() => error);
      })
    );
  }

  refreshToken(): Observable<{ accessToken: string; user: User }> {
    return this.http.post<ApiResponse<{ accessToken: string; user: User }>>(
      this.configService.getAuthUrl('REFRESH'),
      {},
      { withCredentials: true }
    ).pipe(
      map(response => response.data),
      tap(response => {
        this.storageService.setAccessToken(response.accessToken);
        this.storageService.setUser(response.user);
        this.storageService.setPermissions(response.user.permissions || []);
      }),
      catchError(error => {
        this.storageService.clearAuth();
        return throwError(() => error);
      })
    );
  }

  forgotPassword(email: string): Observable<void> {
    return this.http.post<void>(
      this.configService.getAuthUrl('FORGOT_PASSWORD'),
      { email }
    );
  }

  resetPassword(token: string, password: string): Observable<void> {
    return this.http.post<void>(
      this.configService.getAuthUrl('RESET_PASSWORD'),
      { token, password }
    );
  }

  changePassword(currentPassword: string, newPassword: string): Observable<void> {
    return this.http.post<void>(
      this.configService.getAuthUrl('CHANGE_PASSWORD'),
      { currentPassword, newPassword }
    );
  }

  getProfile(): Observable<User> {
    return this.http.get<ApiResponse<User>>(
      this.configService.getAuthUrl('ME')
    ).pipe(
      map(response => response.data),
      tap(user => {
        this.storageService.setUser(user);
      })
    );
  }

  updateProfile(userData: Partial<User>): Observable<User> {
    return this.http.put<ApiResponse<User>>(
      this.configService.getAuthUrl('PROFILE'),
      userData
    ).pipe(
      map(response => response.data),
      tap(user => {
        this.storageService.setUser(user);
      })
    );
  }

  decodeToken(token: string): JwtPayload | null {
    try {
      const payload = token.split('.')[1];
      return JSON.parse(atob(payload));
    } catch {
      return null;
    }
  }

  isTokenExpired(token: string): boolean {
    const payload = this.decodeToken(token);
    if (!payload || !payload.exp) return true;
    return Date.now() >= payload.exp * 1000;
  }

  getCurrentUser(): User | null {
    return this.storageService.getUser();
  }
}
