import { Component, inject } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { ActivatedRoute } from '@angular/router';
import { CarreraService } from '../carrera.service';
import { CrearCarreraRequest, MomentoDelDia } from '../carrera.model';
import { Circuito } from '../../circuito/circuito.model';
import { CircuitoService } from '../../circuito/circuito.service';
import { CircuitoRapidoDialog } from '../../circuito/circuito-rapido-dialog';
import { PerfilService } from '../../perfil/perfil.service';

@Component({
  selector: 'app-nueva-carrera',
  imports: [
    ReactiveFormsModule,
    MatButtonModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
  ],
  templateUrl: './nueva-carrera.html',
  styleUrl: './nueva-carrera.css',
})
export class NuevaCarrera {
  private readonly carreraService = inject(CarreraService);
  private readonly circuitoService = inject(CircuitoService);
  private readonly route = inject(ActivatedRoute);
  private readonly dialog = inject(MatDialog);
  private readonly perfilService = inject(PerfilService);

  circuitos: Circuito[] = [];
  saving = false;
  message = '';
  error = '';
  edad = 0;

  readonly form = new FormGroup({
    circuitoId: new FormControl<number | string | null>(null, Validators.required),
    date: new FormControl(this.today(), Validators.required),
    hours: new FormControl<number | null>(0, [Validators.required, Validators.min(0)]),
    minutes: new FormControl<number | null>(null, [Validators.required, Validators.min(0)]),
    seconds: new FormControl<number | null>(0, [Validators.required, Validators.min(0), Validators.max(59)]),
    distanceKm: new FormControl<number | null>(null),
    timeOfDay: new FormControl<MomentoDelDia>(this.defaultTimeOfDay(), Validators.required),
  });

  constructor() {
    const date = this.route.snapshot.queryParamMap.get('fecha');
    if (date) this.form.patchValue({ date });
    this.perfilService.get().subscribe({
      next: (profile) => {
        const birth = new Date(profile.fechaNacimiento);
        const today = new Date();
        let age = today.getFullYear() - birth.getFullYear();
        const birthdayPassed =
          today.getMonth() > birth.getMonth() ||
          (today.getMonth() === birth.getMonth() && today.getDate() >= birth.getDate());
        if (!birthdayPassed) age--;
        this.edad = age;
      },
    });
    this.loadCircuitos();
  }

  loadCircuitos(): void {
    this.circuitoService.getAll().subscribe({
      next: (circuitos) => (this.circuitos = circuitos),
      error: () => (this.error = 'No se pudieron cargar los circuitos.'),
    });
  }

  circuitoChanged(value: number | string): void {
    if (value === '__crear__') {
      this.form.patchValue({ circuitoId: null });
      this.openCreateCircuito();
      return;
    }
    const circuito = this.circuitos.find((item) => item.id === value);
    this.distanceRequired(circuito?.distanciaKm == null);
    this.form.patchValue({
      distanceKm: circuito?.distanciaKm ?? null,
    });
  }

  openCreateCircuito(): void {
    const dialogRef = this.dialog.open(CircuitoRapidoDialog, {
      width: 'min(92vw, 430px)',
    });
    dialogRef.afterClosed().subscribe((circuito: Circuito | undefined) => {
      if (!circuito) return;
      this.circuitos = [...this.circuitos, circuito].sort((a, b) =>
        a.nombre.localeCompare(b.nombre),
      );
      this.form.patchValue({ circuitoId: circuito.id });
      this.circuitoChanged(circuito.id);
    });
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const value = this.form.getRawValue();
    const request: CrearCarreraRequest = {
      circuitoId: Number(value.circuitoId),
      fecha: value.date!,
      tiempoSegundos:
        (value.hours ?? 0) * 3600 +
        (value.minutes ?? 0) * 60 +
        (value.seconds ?? 0),
      momentoDelDia: value.timeOfDay!,
      edad: this.edad,
      ...(value.distanceKm != null ? { distanciaKm: value.distanceKm } : {}),
    };
    this.saving = true;
    this.error = '';
    this.message = '';
    this.carreraService.create(request).subscribe({
      next: () => {
        this.saving = false;
        this.message = 'Carrera registrada.';
      },
      error: (httpError) => {
        this.saving = false;
        this.error =
          httpError.error?.detail ?? 'No se pudo registrar la carrera. Comprueba los datos.';
      },
    });
  }

  private distanceRequired(required: boolean): void {
    const control = this.form.controls.distanceKm;
    control.setValidators(required ? [Validators.required, Validators.min(0.01)] : [Validators.min(0.01)]);
    control.updateValueAndValidity();
  }

  private today(): string {
    const now = new Date();
    const offset = now.getTimezoneOffset();
    return new Date(now.getTime() - offset * 60_000).toISOString().slice(0, 10);
  }

  private defaultTimeOfDay(): MomentoDelDia {
    return new Date().getHours() < 12 ? 'MANANA' : 'TARDE';
  }
}
