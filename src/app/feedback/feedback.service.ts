import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import {
  CrearFeedbackRequest,
  Feedback,
  FeedbackEstado,
  FeedbackTipo,
} from './feedback.model';

@Injectable({ providedIn: 'root' })
export class FeedbackService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/feedback`;

  create(request: CrearFeedbackRequest): Observable<Feedback> {
    return this.http.post<Feedback>(this.url, request);
  }

  getAll(filters: {
    tipo?: FeedbackTipo;
    estado?: FeedbackEstado;
    orden?: 'asc' | 'desc';
  } = {}): Observable<Feedback[]> {
    let params = new HttpParams();
    if (filters.tipo) params = params.set('tipo', filters.tipo);
    if (filters.estado) params = params.set('estado', filters.estado);
    if (filters.orden) params = params.set('orden', filters.orden);
    return this.http.get<Feedback[]>(this.url, { params });
  }

  updateEstado(id: number, estado: FeedbackEstado): Observable<Feedback> {
    return this.http.patch<Feedback>(`${this.url}/${id}/estado`, { estado });
  }
}
