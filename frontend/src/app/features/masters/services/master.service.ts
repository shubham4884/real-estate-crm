import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { API_CONFIG } from '../../../core/constants/app.constants';

export interface MasterRecord {
  _id: string;
  source?: string;
  status?: string;
  type?: string;
  amenities?: string[];
  location?: string;
  createdAt?: string;
  updatedAt?: string;
}

@Injectable({
  providedIn: 'root'
})
export class MasterService {
  private apiUrl = `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.MASTERS}`;

  constructor(private http: HttpClient) {}

  getAllMasters(filters?: { source?: string; status?: string; type?: string }): Observable<MasterRecord[]> {
    let params = new HttpParams();
    if (filters?.source) params = params.set('source', filters.source);
    if (filters?.status) params = params.set('status', filters.status);
    if (filters?.type) params = params.set('type', filters.type);

    return this.http.get<{ success: boolean; data: MasterRecord[] }>(this.apiUrl, { params })
      .pipe(map(response => response.data));
  }

  getMasterById(id: string): Observable<MasterRecord> {
    return this.http.get<{ success: boolean; data: MasterRecord }>(`${this.apiUrl}/${id}`)
      .pipe(map(response => response.data));
  }

  createMaster(data: Partial<MasterRecord>): Observable<MasterRecord> {
    return this.http.post<{ success: boolean; data: MasterRecord }>(this.apiUrl, data)
      .pipe(map(response => response.data));
  }

  updateMaster(id: string, data: Partial<MasterRecord>): Observable<MasterRecord> {
    return this.http.put<{ success: boolean; data: MasterRecord }>(`${this.apiUrl}/${id}`, data)
      .pipe(map(response => response.data));
  }

  deleteMaster(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  checkIntegrity(masterType: string, masterId: string): Observable<{ integrity: boolean; relatedRecords: number; message: string }> {
    return this.http.get<{ success: boolean; data: { integrity: boolean; relatedRecords: number; message: string } }>(`${this.apiUrl}/integrity/${masterType}/${masterId}`)
      .pipe(map(response => response.data));
  }
}
