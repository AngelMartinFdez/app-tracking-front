import { Component, inject } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { CircuitoService } from './circuito.service';
import { TipoCircuito } from './circuito.model';

@Component({
  selector: 'app-circuito-rapido-dialog',
  imports: [
    ReactiveFormsModule,
    MatButtonModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatCheckboxModule,
  ],
  template: `
    <h2 mat-dialog-title>Crear circuito</h2>
    <form mat-dialog-content [formGroup]="form" class="dialog-form">
      <mat-form-field appearance="outline">
        <mat-label>Nombre</mat-label>
        <input matInput formControlName="nombre" />
      </mat-form-field>
      <mat-form-field appearance="outline">
        <mat-label>Tipo</mat-label>
        <mat-select formControlName="tipo">
          <mat-option value="POPULAR">Popular</mat-option>
          <mat-option value="PROPIO">Propio</mat-option>
        </mat-select>
      </mat-form-field>
      <mat-form-field appearance="outline">
        <mat-label>Distancia (km, opcional)</mat-label>
        <input matInput type="number" step="0.1" min="0.01" formControlName="distanciaKm" />
      </mat-form-field>
      <mat-checkbox formControlName="tieneVueltas">Tiene vueltas</mat-checkbox>
    </form>
    <mat-dialog-actions align="end">
      <button mat-button mat-dialog-close>Cancelar</button>
      <button mat-flat-button color="primary" type="button" [disabled]="saving || form.invalid" (click)="save()">
        {{ saving ? 'Guardando...' : 'Crear' }}
      </button>
    </mat-dialog-actions>
  `,
  styles: [`
    .dialog-form { display: grid; min-width: 280px; padding-top: 8px; }
  `],
})
export class CircuitoRapidoDialog {
  private readonly service = inject(CircuitoService);
  private readonly dialogRef = inject(MatDialogRef<CircuitoRapidoDialog>);

  saving = false;
  form = new FormGroup({
    nombre: new FormControl('', [Validators.required, Validators.maxLength(100)]),
    tipo: new FormControl<TipoCircuito | null>('PROPIO', Validators.required),
    distanciaKm: new FormControl<number | null>(null, Validators.min(0.01)),
    tieneVueltas: new FormControl(false, { nonNullable: true }),
  });

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const value = this.form.getRawValue();
    this.saving = true;
    this.service.create({
      nombre: value.nombre!,
      tipo: value.tipo!,
      distanciaKm: value.distanciaKm,
      tieneVueltas: value.tieneVueltas,
    }).subscribe({
      next: (circuito) => this.dialogRef.close(circuito),
      error: () => (this.saving = false),
    });
  }
}
