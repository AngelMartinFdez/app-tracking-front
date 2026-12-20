import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { CarreraService } from '../carrera/carrera.service';
import { Run } from '../carrera/carrera.model';
import { PerfilService } from '../perfil/perfil.service';
import { ROUTE_COLORS, ROUTE_LABELS, ROUTE_OPTIONS } from '../carrera/carrera.catalog';

interface CalendarDay {
  date: Date;
  key: string;
  inMonth: boolean;
  runs: Run[];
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
  private readonly router = inject(Router);

  name = '';
  greeting = '';
  month = new Date();
  days: CalendarDay[] = [];
  runs: Run[] = [];
  selectedKey = this.dateKey(new Date());
  loading = true;

  readonly weekLabels = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];
  readonly routeLegend = ROUTE_OPTIONS;

  constructor() {
    this.greeting = this.timeGreeting();
    this.perfilService.get().subscribe({
      next: (profile) => (this.name = profile.name),
      error: () => (this.name = ''),
    });
    this.carreraService.getAll(0, 1000).subscribe({
      next: (page) => {
        this.runs = page.content;
        this.loading = false;
        this.buildCalendar();
      },
      error: () => (this.loading = false),
    });
    this.buildCalendar();
  }

  get monthLabel(): string {
    return new Intl.DateTimeFormat('es-ES', {
      month: 'long',
      year: 'numeric',
    }).format(this.month);
  }

  get selectedRuns(): Run[] {
    return this.runs.filter((run) => run.date === this.selectedKey);
  }

  get selectedDayHasRuns(): boolean {
    return this.selectedRuns.length > 0;
  }

  get monthRuns(): Run[] {
    const prefix = `${this.month.getFullYear()}-${`${this.month.getMonth() + 1}`.padStart(2, '0')}`;
    return this.runs.filter((run) => run.date.startsWith(prefix));
  }

  get monthDistance(): number {
    return this.monthRuns.reduce((total, run) => total + run.distanceKm, 0);
  }

  get monthTimeSeconds(): number {
    return this.monthRuns.reduce((total, run) => total + run.timeSeconds, 0);
  }

  changeMonth(delta: number): void {
    this.month = new Date(
      this.month.getFullYear(),
      this.month.getMonth() + delta,
      1,
    );
    this.buildCalendar();
  }

  selectDay(day: CalendarDay): void {
    this.selectedKey = day.key;
  }

  registerSelectedDate(): void {
    void this.router.navigate(['/nueva'], {
      queryParams: { fecha: this.selectedKey },
    });
  }

  routeLabel(route: Run['route']): string {
    return ROUTE_LABELS[route];
  }

  routeColor(route: Run['route']): string {
    return ROUTE_COLORS[route];
  }

  routesForDay(day: CalendarDay): Run['route'][] {
    return [...new Set(day.runs.map((run) => run.route))];
  }

  formatTime(seconds: number): string {
    const minutes = Math.floor(seconds / 60);
    const remaining = seconds % 60;
    return `${minutes}:${remaining.toString().padStart(2, '0')}`;
  }

  pace(run: Run): string {
    const paceSeconds = run.timeSeconds / run.distanceKm;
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

  private buildCalendar(): void {
    const year = this.month.getFullYear();
    const month = this.month.getMonth();
    const first = new Date(year, month, 1);
    const mondayOffset = (first.getDay() + 6) % 7;
    const gridStart = new Date(year, month, 1 - mondayOffset);
    this.days = Array.from({ length: 42 }, (_, index) => {
      const date = new Date(
        gridStart.getFullYear(),
        gridStart.getMonth(),
        gridStart.getDate() + index,
      );
      const key = this.dateKey(date);
      return {
        date,
        key,
        inMonth: date.getMonth() === month,
        runs: this.runs.filter((run) => run.date === key),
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
