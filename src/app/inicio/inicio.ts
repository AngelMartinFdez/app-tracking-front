import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { CarreraService } from '../carrera/carrera.service';
import { Carrera } from '../carrera/carrera.model';
import { PerfilService } from '../perfil/perfil.service';
import { CircuitoService } from '../circuito/circuito.service';
import { Circuito } from '../circuito/circuito.model';

interface CalendarDay {
  date: Date;
  key: string;
  inMonth: boolean;
  runs: Carrera[];
}

@Component({
  selector: 'app-inicio',
  imports: [RouterLink, MatButtonModule, MatIconModule],
  templateUrl: './inicio.html',
  styleUrl: './inicio.css',
})
export class Inicio {
  private readonly carreraService = inject(CarreraService);
  private readonly perfilService = inject(PerfilService);
  private readonly circuitoService = inject(CircuitoService);
  private readonly router = inject(Router);

  name = '';
  greeting = '';
  month = new Date();
  days: CalendarDay[] = [];
  runs: Carrera[] = [];
  circuitos: Circuito[] = [];
  selectedKey = this.dateKey(new Date());

  readonly weekLabels = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];
  readonly circuitColors = ['#1976d2', '#6750a4', '#ef6c00', '#00897b', '#c62828', '#7cb342'];

  constructor() {
    this.greeting = this.timeGreeting();
    this.perfilService.get().subscribe({
      next: (profile) => (this.name = profile.nombre),
      error: () => (this.name = ''),
    });
    this.circuitoService.getAll().subscribe({
      next: (circuitos) => (this.circuitos = circuitos),
      error: () => (this.circuitos = []),
    });
    this.loadMonth();
  }

  get monthLabel(): string {
    return new Intl.DateTimeFormat('es-ES', {
      month: 'long',
      year: 'numeric',
    }).format(this.month);
  }

  get selectedRuns(): Carrera[] {
    return this.runs.filter((run) => run.fecha === this.selectedKey);
  }

  get selectedDayHasRuns(): boolean {
    return this.selectedRuns.length > 0;
  }

  get monthRuns(): Carrera[] {
    return this.runs;
  }

  get monthDistance(): number {
    return this.monthRuns.reduce((total, run) => total + run.distanciaKm, 0);
  }

  get monthTimeSeconds(): number {
    return this.monthRuns.reduce((total, run) => total + run.tiempoSegundos, 0);
  }

  changeMonth(delta: number): void {
    this.month = new Date(this.month.getFullYear(), this.month.getMonth() + delta, 1);
    this.loadMonth();
  }

  selectDay(day: CalendarDay): void {
    this.selectedKey = day.key;
  }

  registerSelectedDate(): void {
    void this.router.navigate(['/nueva'], { queryParams: { fecha: this.selectedKey } });
  }

  circuitsForDay(day: CalendarDay): { id: number; nombre: string; tipo: 'POPULAR' | 'PROPIO' }[] {
    return [...new Map(day.runs.map((run) => [run.circuito.id, run.circuito])).values()];
  }

  circuitColor(circuitoId: number): string {
    const index = this.circuitos.findIndex((circuito) => circuito.id === circuitoId);
    return this.circuitColors[index >= 0 ? index % this.circuitColors.length : circuitoId % this.circuitColors.length];
  }

  formatTime(seconds: number): string {
    const minutes = Math.floor(seconds / 60);
    const remaining = seconds % 60;
    return `${minutes}:${remaining.toString().padStart(2, '0')}`;
  }

  pace(run: Carrera): string {
    const paceSeconds = run.tiempoSegundos / run.distanciaKm;
    const minutes = Math.floor(paceSeconds / 60);
    const seconds = Math.round(paceSeconds % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')} min/km`;
  }

  isToday(key: string): boolean {
    return key === this.dateKey(new Date());
  }

  formatDuration(seconds: number): string {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    return hours ? `${hours} h ${minutes} min` : `${minutes} min`;
  }

  private loadMonth(): void {
    this.carreraService
      .getAll({
        anio: this.month.getFullYear(),
        mes: this.month.getMonth() + 1,
        orden: 'asc',
      })
      .subscribe({
        next: (runs) => {
          this.runs = runs;
          this.buildCalendar();
        },
        error: () => {
          this.runs = [];
          this.buildCalendar();
        },
      });
  }

  private buildCalendar(): void {
    const year = this.month.getFullYear();
    const month = this.month.getMonth();
    const first = new Date(year, month, 1);
    const mondayOffset = (first.getDay() + 6) % 7;
    const gridStart = new Date(year, month, 1 - mondayOffset);
    this.days = Array.from({ length: 42 }, (_, index) => {
      const date = new Date(gridStart.getFullYear(), gridStart.getMonth(), gridStart.getDate() + index);
      const key = this.dateKey(date);
      return {
        date,
        key,
        inMonth: date.getMonth() === month,
        runs: this.runs.filter((run) => run.fecha === key),
      };
    });
  }

  private dateKey(date: Date): string {
    const year = date.getFullYear();
    const month = `${date.getMonth() + 1}`.padStart(2, '0');
    const day = `${date.getDate()}`.padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  private timeGreeting(): string {
    const hour = new Date().getHours();
    if (hour < 12) return 'Buenos días';
    if (hour < 20) return 'Buenas tardes';
    return 'Buenas noches';
  }
}
