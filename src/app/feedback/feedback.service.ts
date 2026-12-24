import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { map } from 'rxjs';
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
    return this.http.post<{
      id: number;
      type: FeedbackTipo;
      title: string;
      description: string;
      status: FeedbackEstado;
      appVersion: string | null;
      screen: string | null;
      device: string | null;
      createdAt: string;
    }>(this.url, {
      type: request.tipo,
      title: request.titulo,
      description: request.descripcion,
      appVersion: request.versionApp,
      screen: request.pantalla,
      device: request.dispositivo,
    }).pipe(map((item) => this.toFrontend(item)));
  }

  getAll(filters: {
    tipo?: FeedbackTipo;
    estado?: FeedbackEstado;
    orden?: 'asc' | 'desc';
  } = {}): Observable<Feedback[]> {
    let params = new HttpParams();
    if (filters.tipo) params = params.set('type', filters.tipo);
    if (filters.estado) params = params.set('status', filters.estado);
    return this.http.get<Array<{
      id: number;
      type: FeedbackTipo;
      title: string;
      description: string;
      status: FeedbackEstado;
      appVersion: string | null;
      screen: string | null;
      device: string | null;
      createdAt: string;
    }>>(this.url, { params }).pipe(map((items) => items.map((item) => this.toFrontend(item))));
  }

  updateEstado(id: number, estado: FeedbackEstado): Observable<Feedback> {
    return this.http.patch<{
      id: number;
      type: FeedbackTipo;
      title: string;
      description: string;
      status: FeedbackEstado;
      appVersion: string | null;
      screen: string | null;
      device: string | null;
      createdAt: string;
    }>(`${this.url}/${id}/status`, { status: estado }).pipe(map((item) => this.toFrontend(item)));
  }

  private toFrontend(item: {
    id: number;
    type: FeedbackTipo;
    title: string;
    description: string;
    status: FeedbackEstado;
    appVersion: string | null;
    screen: string | null;
    device: string | null;
    createdAt: string;
  }): Feedback {
    return {
      id: item.id,
      tipo: item.type,
      titulo: item.title,
      descripcion: item.description,
      estado: item.status,
      versionApp: item.appVersion,
      pantalla: item.screen,
      dispositivo: item.device,
      creadoEn: item.createdAt,
    };
  }
}
