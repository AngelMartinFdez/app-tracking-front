import { Component, inject } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { CarreraService } from '../carrera.service';
import { Run } from '../carrera.model';

@Component({
  selector: 'app-historial',
  imports: [MatCardModule],
  templateUrl: './historial.html',
  styleUrl: './historial.css',
})
export class Historial {
  private readonly carreraService = inject(CarreraService);

  runs: Run[] = [];
  loading = true;
  error = '';

  readonly routeLabels: Record<Run['route'], string> = {
    LONG: 'Largo',
    SHORT: 'Corto',
    OUTER_LAGOON: 'Laguna exterior',
  };

  constructor() {
    this.carreraService.getAll(0, 20).subscribe({
      next: (page) => {
        this.runs = [...page.content].sort((a, b) =>
          b.date.localeCompare(a.date),
        );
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

  pace(run: Run): string {
    if (!run.distanceKm) return '-';
    const paceSeconds = run.timeSeconds / run.distanceKm;
    const minutes = Math.floor(paceSeconds / 60);
    const seconds = Math.round(paceSeconds % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')} min/km`;
  }
}
