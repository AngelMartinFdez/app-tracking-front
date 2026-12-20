import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { ApiErrorService } from './feedback/api-error.service';

@Component({
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  private readonly apiError = inject(ApiErrorService);
  private readonly router = inject(Router);

  lastError = '';

  constructor() {
    this.apiError.error.subscribe((error) => {
      this.lastError = error.message || `Error ${error.status} al contactar con la API`;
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
