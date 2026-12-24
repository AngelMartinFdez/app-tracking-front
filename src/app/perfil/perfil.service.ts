import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { catchError, map, throwError } from 'rxjs';
import { environment } from '../../environments/environment';
import { Perfil } from './perfil.model';

@Injectable({ providedIn: 'root' })
export class PerfilService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/perfil`;
  private readonly listUrl = `${environment.apiUrl}/perfiles`;

  getAll() {
    return this.http.get<Array<{ id: number; name: string; dateOfBirth: string }>>(this.listUrl).pipe(
      map((profiles) => profiles.map((profile) => ({
        id: profile.id,
        nombre: profile.name,
        fechaNacimiento: profile.dateOfBirth,
      }))),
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
}
