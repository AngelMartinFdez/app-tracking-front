import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { CreateRunRequest, Run, RunsPage } from './carrera.model';

@Injectable({ providedIn: 'root' })
export class CarreraService {
  private readonly http = inject(HttpClient);
  private readonly runsUrl = `${environment.apiUrl}/v1/runs`;

  create(request: CreateRunRequest): Observable<Run> {
    return this.http.post<Run>(this.runsUrl, request);
  }

  getAll(offset = 0, limit = 20): Observable<RunsPage> {
    const params = new HttpParams()
      .set('offset', offset)
      .set('limit', limit);
    return this.http.get<RunsPage>(this.runsUrl, { params });
  }

  getById(id: number): Observable<Run> {
    return this.http.get<Run>(`${this.runsUrl}/${id}`);
  }
}
