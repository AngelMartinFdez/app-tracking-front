import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { map, Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Circuito, CrearCircuitoRequest, TipoCircuito } from './circuito.model';

@Injectable({ providedIn: 'root' })
export class CircuitoService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/circuitos`;

  getAll(tipo?: TipoCircuito): Observable<Circuito[]> {
    let params = new HttpParams();
    if (tipo) params = params.set('type', tipo);
    return this.http.get<Array<{ id: number; name: string; type: TipoCircuito; distanceKm: number | null }>>(this.url, { params }).pipe(
      map((circuits) => circuits.map((circuit) => ({
        id: circuit.id,
        nombre: circuit.name,
        tipo: circuit.type,
        distanciaKm: circuit.distanceKm,
      }))),
    );
  }

  create(request: CrearCircuitoRequest): Observable<Circuito> {
    return this.http.post<{ id: number; name: string; type: TipoCircuito; distanceKm: number | null }>(
      this.url,
      { name: request.nombre, type: request.tipo, distanceKm: request.distanciaKm },
    ).pipe(map((circuit) => ({
      id: circuit.id,
      nombre: circuit.name,
      tipo: circuit.type,
      distanciaKm: circuit.distanceKm,
    })));
  }

  getById(id: number): Observable<Circuito> {
    return this.http.get<{ id: number; name: string; type: TipoCircuito; distanceKm: number | null }>(`${this.url}/${id}`).pipe(
      map((circuit) => ({
        id: circuit.id,
        nombre: circuit.name,
        tipo: circuit.type,
        distanciaKm: circuit.distanceKm,
      })),
    );
  }
}
