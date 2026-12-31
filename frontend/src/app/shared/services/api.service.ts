import { Injectable } from '@angular/core';
import { HttpClient, HttpParams, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ConfigService } from '../../core/services/config.service';
import { API_CONFIG } from '../../core/constants/app.constants';

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface QueryParams {
  page?: number;
  limit?: number;
  search?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  [key: string]: any;
}

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  constructor(
    private http: HttpClient,
    private configService: ConfigService
  ) {}

  private buildParams(params: QueryParams): HttpParams {
    let httpParams = new HttpParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        httpParams = httpParams.set(key, value.toString());
      }
    });
    return httpParams;
  }

  get<T>(endpoint: string, params?: QueryParams): Observable<T> {
    return this.http.get<T>(endpoint, { params: this.buildParams(params || {}) });
  }

  getPaginated<T>(endpoint: string, params?: QueryParams): Observable<PaginatedResponse<T>> {
    return this.http.get<PaginatedResponse<T>>(endpoint, { params: this.buildParams(params || {}) });
  }

  post<T>(endpoint: string, body: any): Observable<T> {
    return this.http.post<T>(endpoint, body);
  }

  put<T>(endpoint: string, body: any): Observable<T> {
    return this.http.put<T>(endpoint, body);
  }

  patch<T>(endpoint: string, body: any): Observable<T> {
    return this.http.patch<T>(endpoint, body);
  }

  delete<T>(endpoint: string): Observable<T> {
    return this.http.delete<T>(endpoint);
  }

  // Helper methods for common CRUD operations
  getAll<T>(module: keyof typeof API_CONFIG.ENDPOINTS, params?: QueryParams): Observable<PaginatedResponse<T>> {
    const url = this.configService.getModuleUrl(module);
    return this.getPaginated<T>(url, params);
  }

  getById<T>(module: keyof typeof API_CONFIG.ENDPOINTS, id: string): Observable<T> {
    const url = `${this.configService.getModuleUrl(module)}/${id}`;
    return this.get<T>(url);
  }

  create<T>(module: keyof typeof API_CONFIG.ENDPOINTS, data: Partial<T>): Observable<T> {
    const url = this.configService.getModuleUrl(module);
    return this.post<T>(url, data);
  }

  update<T>(module: keyof typeof API_CONFIG.ENDPOINTS, id: string, data: Partial<T>): Observable<T> {
    const url = `${this.configService.getModuleUrl(module)}/${id}`;
    return this.put<T>(url, data);
  }

  remove(module: keyof typeof API_CONFIG.ENDPOINTS, id: string): Observable<void> {
    const url = `${this.configService.getModuleUrl(module)}/${id}`;
    return this.delete<void>(url);
  }
}