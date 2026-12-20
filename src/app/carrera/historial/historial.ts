import { Component, inject } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { CarreraService } from '../carrera.service';
import { Carrera } from '../carrera.model';

@Component({
  selector: 'app-historial',
  imports: [MatCardModule],
  templateUrl: './historial.html',
  styleUrl: './historial.css',
})
export class Historial {
  private readonly carreraService = inject(CarreraService);

  runs: Carrera[] = [];
  loading = true;
  error = '';

  constructor() {
    this.carreraService.getAll({ orden: 'desc' }).subscribe({
      next: (runs) => {
        this.runs = runs;
        this.loading = false;
      },
      error: () => {
        this.error = 'No se pudo cargar el historial.';
        this.loading = false;
      },
    });
  }

  formatTime(seconds: number): string {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  }

  pace(run: Carrera): string {
    if (!run.distanciaKm) return '-';
    const paceSeconds = run.tiempoSegundos / run.distanciaKm;
    const minutes = Math.floor(paceSeconds / 60);
    const seconds = Math.round(paceSeconds % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')} min/km`;
  }
}
