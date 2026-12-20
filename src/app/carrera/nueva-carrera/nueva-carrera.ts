import { Component, inject } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { ActivatedRoute } from '@angular/router';
import { CarreraService } from '../carrera.service';
import { CreateRunRequest, Route, TimeOfDay } from '../carrera.model';

@Component({
  selector: 'app-nueva-carrera',
  imports: [
    ReactiveFormsModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
  ],
  templateUrl: './nueva-carrera.html',
  styleUrl: './nueva-carrera.css',
})
export class NuevaCarrera {
  private readonly carreraService = inject(CarreraService);
  private readonly route = inject(ActivatedRoute);

  readonly routes: { value: Route; label: string }[] = [
    { value: 'LONG', label: 'Largo' },
    { value: 'SHORT', label: 'Corto' },
    { value: 'OUTER_LAGOON', label: 'Laguna exterior' },
  ];

  readonly form = new FormGroup({
    route: new FormControl<Route | null>(null, Validators.required),
    date: new FormControl(this.today(), Validators.required),
    minutes: new FormControl<number | null>(null, [
      Validators.required,
      Validators.min(0),
    ]),
    seconds: new FormControl<number | null>(0, [
      Validators.required,
      Validators.min(0),
      Validators.max(59),
    ]),
    distanceKm: new FormControl<number | null>(null, [
      Validators.required,
      Validators.min(0.01),
    ]),
    timeOfDay: new FormControl<TimeOfDay>(this.defaultTimeOfDay(), Validators.required),
    age: new FormControl<number | null>(null, [
      Validators.required,
      Validators.min(1),
      Validators.max(120),
    ]),
  });

  saving = false;
  message = '';
  error = '';

  constructor() {
    const date = this.route.snapshot.queryParamMap.get('fecha');
    if (date) {
      this.form.patchValue({ date });
    }
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const value = this.form.getRawValue();
    const request: CreateRunRequest = {
      route: value.route!,
      date: value.date!,
      timeSeconds: (value.minutes ?? 0) * 60 + (value.seconds ?? 0),
      distanceKm: value.distanceKm!,
      timeOfDay: value.timeOfDay!,
      age: value.age!,
    };

    this.saving = true;
    this.message = '';
    this.error = '';
    this.carreraService.create(request).subscribe({
      next: () => {
        this.saving = false;
        this.message = 'Carrera registrada.';
        this.form.patchValue({
          minutes: null,
          seconds: 0,
          distanceKm: null,
        });
      },
      error: () => {
        this.saving = false;
        this.error = 'No se pudo registrar la carrera. Comprueba los datos y el servidor.';
      },
    });
  }

  private today(): string {
    const now = new Date();
    const offset = now.getTimezoneOffset();
    return new Date(now.getTime() - offset * 60_000).toISOString().slice(0, 10);
  }

  private defaultTimeOfDay(): TimeOfDay {
    return new Date().getHours() < 12 ? 'MORNING' : 'AFTERNOON';
  }
}
