import { Component, inject } from '@angular/core';
import { ChangeDetectorRef } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { Router } from '@angular/router';
import { PerfilService } from './perfil.service';

@Component({
  selector: 'app-perfil-setup',
  imports: [ReactiveFormsModule, MatButtonModule, MatFormFieldModule, MatInputModule],
  templateUrl: './perfil-setup.html',
  styleUrl: './perfil-setup.css',
})
export class PerfilSetup {
  private readonly perfilService = inject(PerfilService);
  private readonly router = inject(Router);
  private readonly changeDetector = inject(ChangeDetectorRef);

  saving = false;
  error = '';
  loading = true;
  profiles: Array<{ id?: number; nombre: string; fechaNacimiento: string; cantidadCarreras?: number }> = [];
  creating = false;
  readonly form = new FormGroup({
    nombre: new FormControl('', [Validators.required, Validators.maxLength(100)]),
    fechaNacimiento: new FormControl('', [Validators.required]),
  });

  constructor() {
    this.perfilService.getAll().subscribe({
      next: (profiles) => {
        this.profiles = profiles;
        this.loading = false;
        this.changeDetector.markForCheck();
      },
      error: (error) => {
        this.loading = false;
        if (error.status !== 404) this.error = 'No se pudo consultar los perfiles.';
        this.changeDetector.markForCheck();
      },
    });
  }

  selectProfile(profile: { id?: number; nombre: string; fechaNacimiento: string; cantidadCarreras?: number }): void {
    localStorage.setItem('selectedProfile', JSON.stringify(profile));
    void this.router.navigate(['/inicio']);
  }

  showCreate(): void {
    this.creating = true;
  }

  cancelCreate(): void {
    this.creating = false;
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const value = this.form.getRawValue();
    this.saving = true;
    this.error = '';
    this.perfilService.create({
      nombre: value.nombre!,
      fechaNacimiento: value.fechaNacimiento!,
    }).subscribe({
      next: (profile) => {
        this.profiles = [...this.profiles, profile];
        this.saving = false;
        this.creating = false;
        localStorage.setItem('selectedProfile', JSON.stringify(profile));
        void this.router.navigate(['/inicio']);
        this.changeDetector.markForCheck();
      },
      error: () => {
        this.error = 'No se pudo guardar el perfil.';
        this.saving = false;
        this.changeDetector.markForCheck();
      },
    });
  }
}
