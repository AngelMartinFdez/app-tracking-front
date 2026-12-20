import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Carrera, CrearCarreraRequest } from './carrera.model';

@Injectable({ providedIn: 'root' })
export class CarreraService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/carreras`;

  create(request: CrearCarreraRequest): Observable<Carrera> {
    return this.http.post<Carrera>(this.url, request);
  }

  getAll(filters: {
    anio?: number;
    mes?: number;
    circuitoId?: number;
    orden?: 'asc' | 'desc';
  } = {}): Observable<Carrera[]> {
    let params = new HttpParams();
    if (filters.anio !== undefined) params = params.set('anio', filters.anio);
    if (filters.mes !== undefined) params = params.set('mes', filters.mes);
    if (filters.circuitoId !== undefined) {
      params = params.set('circuitoId', filters.circuitoId);
    }
    if (filters.orden !== undefined) params = params.set('orden', filters.orden);
    return this.http.get<Carrera[]>(this.url, { params });
  }

  getById(id: number): Observable<Carrera> {
    return this.http.get<Carrera>(`${this.url}/${id}`);
  }
}
