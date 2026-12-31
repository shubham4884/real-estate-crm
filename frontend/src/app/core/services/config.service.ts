import { Injectable } from '@angular/core';
import { API_CONFIG } from '../constants/app.constants';

@Injectable({
  providedIn: 'root'
})
export class ConfigService {
  private apiBaseUrl = '';

  constructor() {
    this.apiBaseUrl = API_CONFIG.BASE_URL;
  }

  getApiUrl(endpoint: string): string {
    return `${this.apiBaseUrl}${endpoint}`;
  }

  getAuthUrl(endpoint: string): string {
    return this.getApiUrl(API_CONFIG.ENDPOINTS.AUTH[endpoint as keyof typeof API_CONFIG.ENDPOINTS.AUTH] || endpoint);
  }

  getModuleUrl(module: keyof typeof API_CONFIG.ENDPOINTS): string {
    const endpoint = API_CONFIG.ENDPOINTS[module];
    return typeof endpoint === 'string' ? this.getApiUrl(endpoint) : '';
  }
}