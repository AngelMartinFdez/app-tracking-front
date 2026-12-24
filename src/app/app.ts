import { Component, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { ApiErrorService } from './feedback/api-error.service';
import { environment } from '../environments/environment';

@Component({
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  private readonly apiError = inject(ApiErrorService);
  private readonly router = inject(Router);
  private readonly http = inject(HttpClient);

  lastError = '';
  serverState: 'checking' | 'ready' | 'error' = 'checking';

  constructor() {
    this.apiError.error.subscribe((error) => {
      this.lastError = error.message || `Error ${error.status} al contactar con la API`;
    });
    this.checkServer();
  }

  checkServer(): void {
    this.serverState = 'checking';
    const healthUrl = environment.backendUrl
      ? `${environment.backendUrl}/actuator/health`
      : '/actuator/health';

    this.http.get<{ status?: string }>(healthUrl).subscribe({
      next: (health) => {
        this.serverState = health.status === 'UP' ? 'ready' : 'error';
      },
      error: () => {
        this.serverState = 'error';
      },
    });
  }

  reportError(): void {
    const pantalla = this.router.url.split('?')[0].replace('/', '') || 'inicio';
    void this.router.navigate(['/feedback'], {
      queryParams: {
        tipo: 'BUG',
        pantalla,
        descripcion: `Error al llamar a la API: ${this.lastError}`,
      },
    });
  }
}
