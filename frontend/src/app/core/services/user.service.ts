import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ConfigService } from './config.service';
import { User, Role, Permission } from '../models/user.model';

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface UserFilters {
  page?: number;
  limit?: number;
  search?: string;
  role?: string;
  teamId?: string;
  isActive?: boolean;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

@Injectable({
  providedIn: 'root'
})
export class UserService {
  constructor(
    private http: HttpClient,
    private configService: ConfigService
  ) {}

  getUsers(filters: UserFilters = {}): Observable<PaginatedResponse<User>> {
    let params = new HttpParams();

    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params = params.set(key, value.toString());
      }
    });

    return this.http.get<PaginatedResponse<User>>(
      this.configService.getModuleUrl('USERS'),
      { params }
    );
  }

  getUserById(id: string): Observable<User> {
    return this.http.get<User>(
      `${this.configService.getModuleUrl('USERS')}/${id}`
    );
  }

  createUser(userData: Partial<User>): Observable<User> {
    return this.http.post<User>(
      this.configService.getModuleUrl('USERS'),
      userData
    );
  }

  updateUser(id: string, userData: Partial<User>): Observable<User> {
    return this.http.put<User>(
      `${this.configService.getModuleUrl('USERS')}/${id}`,
      userData
    );
  }

  deleteUser(id: string): Observable<void> {
    return this.http.delete<void>(
      `${this.configService.getModuleUrl('USERS')}/${id}`
    );
  }

  activateUser(id: string): Observable<User> {
    return this.http.patch<User>(
      `${this.configService.getModuleUrl('USERS')}/${id}/activate`,
      {}
    );
  }

  deactivateUser(id: string): Observable<User> {
    return this.http.patch<User>(
      `${this.configService.getModuleUrl('USERS')}/${id}/deactivate`,
      {}
    );
  }

  assignRole(userId: string, roleId: string): Observable<User> {
    return this.http.patch<User>(
      `${this.configService.getModuleUrl('USERS')}/${userId}/role`,
      { roleId }
    );
  }

  assignTeam(userId: string, teamId: string): Observable<User> {
    return this.http.patch<User>(
      `${this.configService.getModuleUrl('USERS')}/${userId}/team`,
      { teamId }
    );
  }

  getRoles(): Observable<Role[]> {
    return this.http.get<Role[]>(
      this.configService.getModuleUrl('ROLES')
    );
  }

  getRoleById(id: string): Observable<Role> {
    return this.http.get<Role>(
      `${this.configService.getModuleUrl('ROLES')}/${id}`
    );
  }

  createRole(roleData: Partial<Role>): Observable<Role> {
    return this.http.post<Role>(
      this.configService.getModuleUrl('ROLES'),
      roleData
    );
  }

  updateRole(id: string, roleData: Partial<Role>): Observable<Role> {
    return this.http.put<Role>(
      `${this.configService.getModuleUrl('ROLES')}/${id}`,
      roleData
    );
  }

  deleteRole(id: string): Observable<void> {
    return this.http.delete<void>(
      `${this.configService.getModuleUrl('ROLES')}/${id}`
    );
  }

  getPermissions(): Observable<Permission[]> {
    return this.http.get<Permission[]>(
      this.configService.getModuleUrl('PERMISSIONS')
    );
  }
}