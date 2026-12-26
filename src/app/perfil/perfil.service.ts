import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { catchError, forkJoin, map, of, switchMap, throwError } from 'rxjs';
import { environment } from '../../environments/environment';
import { Perfil } from './perfil.model';

@Injectable({ providedIn: 'root' })
export class PerfilService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/perfil`;
  private readonly listUrl = `${environment.apiUrl}/perfiles`;

  getAll() {
    return this.http.get<Array<{
      id?: number;
      name?: string;
      nombre?: string;
      dateOfBirth?: string;
      fechaNacimiento?: string;
      runCount?: number;
      runsCount?: number;
      raceCount?: number;
      carrerasCount?: number;
      cantidadCarreras?: number;
      totalCarreras?: number;
      totalRuns?: number;
    }>>(this.listUrl).pipe(
      catchError((error) => {
        if (error.status !== 404) return throwError(() => error);

        return forkJoin({
          profile: this.http.get<{ name: string; dateOfBirth: string }>(this.url),
          carreras: this.http
            .get<{ totalElements?: number }>(`${environment.apiUrl}/carreras`)
            .pipe(catchError(() => of({ totalElements: 0 }))),
        }).pipe(
          map(({ profile, carreras }) => [{
            id: undefined,
            name: profile.name,
            nombre: profile.name,
            dateOfBirth: profile.dateOfBirth,
            fechaNacimiento: profile.dateOfBirth,
            cantidadCarreras: carreras.totalElements ?? 0,
          }]),
          catchError((profileError) =>
            profileError.status === 404 ? of([]) : throwError(() => profileError),
          ),
        );
      }),
      switchMap((profiles) => {
        const normalized = profiles.map((profile) => ({
          id: profile.id,
          nombre: profile.name ?? profile.nombre ?? '',
          fechaNacimiento: profile.dateOfBirth ?? profile.fechaNacimiento ?? '',
          cantidadCarreras: this.profileRaceCount(profile),
        }));

        if (normalized.every((profile) => profile.cantidadCarreras !== undefined)) {
          return of(normalized);
        }

        return this.http
          .get<{ totalElements?: number }>(`${environment.apiUrl}/carreras`)
          .pipe(
            catchError(() => of({ totalElements: 0 })),
            map((carreras) => normalized.map((profile) => ({
              ...profile,
              cantidadCarreras: profile.cantidadCarreras ?? carreras.totalElements ?? 0,
            }))),
          );
      }),
    );
  }

  create(profile: Perfil) {
    return this.http.post<{ id: number; name: string; dateOfBirth: string }>(this.listUrl, {
      name: profile.nombre,
      dateOfBirth: profile.fechaNacimiento,
    }).pipe(
      map((saved) => ({
        id: saved.id,
        nombre: saved.name,
        fechaNacimiento: saved.dateOfBirth,
      })),
      catchError((error) => {
        if (error.status === 404 || error.status === 405) {
          return this.put(profile);
        }
        return throwError(() => error);
      }),
    );
  }

  get() {
    return this.http.get<{ name: string; dateOfBirth: string }>(this.url).pipe(
      map((profile) => ({
        nombre: profile.name,
        fechaNacimiento: profile.dateOfBirth,
      })),
    );
  }

  put(profile: Perfil) {
    return this.http.put<{ name: string; dateOfBirth: string }>(this.url, {
      name: profile.nombre,
      dateOfBirth: profile.fechaNacimiento,
    }).pipe(
      map((saved) => ({
        nombre: saved.name,
        fechaNacimiento: saved.dateOfBirth,
      })),
    );
  }

  private profileRaceCount(profile: {
    runCount?: number;
    runsCount?: number;
    raceCount?: number;
    carrerasCount?: number;
    cantidadCarreras?: number;
    totalCarreras?: number;
    totalRuns?: number;
  }): number | undefined {
    return profile.runCount
      ?? profile.runsCount
      ?? profile.raceCount
      ?? profile.carrerasCount
      ?? profile.cantidadCarreras
      ?? profile.totalCarreras
      ?? profile.totalRuns;
  }
}
