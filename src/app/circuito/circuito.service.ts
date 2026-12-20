import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Circuito, CrearCircuitoRequest, TipoCircuito } from './circuito.model';

@Injectable({ providedIn: 'root' })
export class CircuitoService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/circuitos`;

  getAll(tipo?: TipoCircuito): Observable<Circuito[]> {
    let params = new HttpParams();
    if (tipo) params = params.set('tipo', tipo);
    return this.http.get<Circuito[]>(this.url, { params });
  }

  create(request: CrearCircuitoRequest): Observable<Circuito> {
    return this.http.post<Circuito>(this.url, request);
  }

  getById(id: number): Observable<Circuito> {
    return this.http.get<Circuito>(`${this.url}/${id}`);
  }
}
