import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { forkJoin, map, Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Carrera, CrearCarreraRequest } from './carrera.model';

interface CarreraDto {
  id: number;
  circuitId: number;
  date: string;
  timeSeconds: number;
  distanceKm: number;
  timeOfDay: 'MORNING' | 'AFTERNOON';
  age: number;
}

interface CircuitDto {
  id: number;
  name: string;
  type: 'POPULAR' | 'PROPIO';
  distanceKm: number | null;
}

@Injectable({ providedIn: 'root' })
export class CarreraService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/carreras`;

  create(request: CrearCarreraRequest): Observable<Carrera> {
    return forkJoin({
      run: this.http.post<CarreraDto>(this.url, {
        circuitId: request.circuitoId,
        date: request.fecha,
        timeSeconds: request.tiempoSegundos,
        distanceKm: request.distanciaKm,
        timeOfDay: request.momentoDelDia === 'MANANA' ? 'MORNING' : 'AFTERNOON',
        age: request.edad,
      }),
      circuits: this.http.get<CircuitDto[]>(`${environment.apiUrl}/circuitos`),
    }).pipe(map(({ run, circuits }) => this.toCarrera(run, circuits)));
  }

  getAll(filters: {
    anio?: number;
    mes?: number;
    offset?: number;
    limit?: number;
  } = {}): Observable<Carrera[]> {
    let params = new HttpParams();
    if (filters.anio !== undefined) params = params.set('anio', filters.anio);
    if (filters.mes !== undefined) params = params.set('mes', filters.mes);
    if (filters.offset !== undefined) params = params.set('offset', filters.offset);
    if (filters.limit !== undefined) params = params.set('limit', filters.limit);
    return forkJoin({
      page: this.http.get<{ content: CarreraDto[] }>(this.url, { params }),
      circuits: this.http.get<CircuitDto[]>(`${environment.apiUrl}/circuitos`),
    }).pipe(
      map(({ page, circuits }) =>
        page.content.map((run) => {
          const circuit = circuits.find((item) => item.id === run.circuitId);
          return {
            id: run.id,
            circuito: {
              id: run.circuitId,
              nombre: circuit?.name ?? '',
              tipo: circuit?.type ?? 'PROPIO',
            },
            fecha: run.date,
            tiempoSegundos: run.timeSeconds,
            distanciaKm: run.distanceKm,
            momentoDelDia: run.timeOfDay === 'MORNING' ? 'MANANA' : 'TARDE',
            edad: run.age,
          };
        }),
      ),
    );
  }

  getById(id: number): Observable<Carrera> {
    return forkJoin({
      run: this.http.get<CarreraDto>(`${this.url}/${id}`),
      circuits: this.http.get<CircuitDto[]>(`${environment.apiUrl}/circuitos`),
    }).pipe(map(({ run, circuits }) => this.toCarrera(run, circuits)));
  }

  private toCarrera(run: CarreraDto, circuits: CircuitDto[]): Carrera {
    const circuit = circuits.find((item) => item.id === run.circuitId);
    return {
      id: run.id,
      circuito: {
        id: run.circuitId,
        nombre: circuit?.name ?? '',
        tipo: circuit?.type ?? 'PROPIO',
      },
      fecha: run.date,
      tiempoSegundos: run.timeSeconds,
      distanciaKm: run.distanceKm,
      momentoDelDia: run.timeOfDay === 'MORNING' ? 'MANANA' : 'TARDE',
      edad: run.age,
    };
  }
}
