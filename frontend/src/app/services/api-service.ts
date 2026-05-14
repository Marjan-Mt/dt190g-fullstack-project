import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment'; // API base URL from config

// Gender type
export type Gender = 'male' | 'female';

// Patient create DTO
export interface PatientCreateDto {
  externalPatientId: number;
  age?: number;
  gender?: Gender;
  weightKg?: number;
  heightM?: number;
}

// Patient update DTO
export interface PatientUpdateDto {
  age?: number;
  gender?: Gender;
  weightKg?: number;
  heightM?: number;
}

// Vital create DTO
export interface VitalCreateDto {
  patient: string; // Mongo ObjectId
  measuredAt?: string;
  heartRate?: number;
  respiratoryRate?: number;
  systolicBP?: number;
  diastolicBP?: number;
  temperatureC?: number;
  oxygenSaturation?: number;
  riskCategory?: 'Low Risk' | 'High Risk';
}

// Vital update DTO
export interface VitalUpdateDto {
  measuredAt?: string;
  heartRate?: number;
  respiratoryRate?: number;
  systolicBP?: number;
  diastolicBP?: number;
  temperatureC?: number;
  oxygenSaturation?: number;
  riskCategory?: 'Low Risk' | 'High Risk';
}

// Generic API message response
export interface ApiMessageResponse {
  message: string;
}

// Logged-in user response
export interface MeResponse {
  id: string;
  userId: string;
  firstName: string;
  lastName: string;
}

@Injectable({
  providedIn: 'root',
})
export class ApiService {
  // Base API URL (no hardcoded localhost)
  private baseUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  // Get all patients (admin)
  getPatients(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/patients`, {
      withCredentials: true,
    });
  }

  // Create a new patient (admin)
  addPatient(data: PatientCreateDto): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/patients`, data, {
      withCredentials: true,
    });
  }

  // Update patient by id (admin)
  updatePatient(id: string, data: PatientUpdateDto): Observable<any> {
    return this.http.put<any>(`${this.baseUrl}/patients/${id}`, data, {
      withCredentials: true,
    });
  }

  // Delete patient by id (admin)
  deletePatient(id: string): Observable<ApiMessageResponse> {
    return this.http.delete<ApiMessageResponse>(
      `${this.baseUrl}/patients/${id}`,
      { withCredentials: true }
    );
  }

  // Get all vitals (admin)
  getVitals(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/vitals`, {
      withCredentials: true,
    });
  }

  // Create a new vital (admin)
  addVital(data: VitalCreateDto): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/vitals`, data, {
      withCredentials: true,
    });
  }

  // Update vital by id (admin)
  updateVital(id: string, data: VitalUpdateDto): Observable<any> {
    return this.http.put<any>(`${this.baseUrl}/vitals/${id}`, data, {
      withCredentials: true,
    });
  }

  // Delete vital by id (admin)
  deleteVital(id: string): Observable<ApiMessageResponse> {
    return this.http.delete<ApiMessageResponse>(
      `${this.baseUrl}/vitals/${id}`,
      { withCredentials: true }
    );
  }

  // Get monitor data (public page)
  getMonitor(page: number): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/monitor?page=${page}`);
  }

  // Login user
  login(data: { userId: string; password: string }): Observable<ApiMessageResponse> {
    return this.http.post<ApiMessageResponse>(`${this.baseUrl}/login`, data, {
      withCredentials: true,
    });
  }

  // Logout user
  logout(): Observable<ApiMessageResponse> {
    return this.http.get<ApiMessageResponse>(`${this.baseUrl}/logout`, {
      withCredentials: true,
    });
  }

  // Check login status
  me(): Observable<MeResponse> {
    return this.http.get<MeResponse>(`${this.baseUrl}/me`, {
      withCredentials: true,
    });
  }
}
