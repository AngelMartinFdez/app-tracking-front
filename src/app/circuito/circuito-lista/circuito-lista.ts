import { Component, inject } from '@angular/core';
import { ChangeDetectorRef } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatCardModule } from '@angular/material/card';
import { CircuitoService } from '../circuito.service';
import { Circuito } from '../circuito.model';
import { CircuitoRapidoDialog } from '../circuito-rapido-dialog';

@Component({
  selector: 'app-circuito-lista',
  imports: [MatButtonModule, MatDialogModule, MatCardModule],
  templateUrl: './circuito-lista.html',
  styleUrl: './circuito-lista.css',
})
export class CircuitoLista {
  private readonly service = inject(CircuitoService);
  private readonly dialog = inject(MatDialog);
  private readonly changeDetector = inject(ChangeDetectorRef);

  circuitos: Circuito[] = [];
  loading = true;
  error = '';

  constructor() {
    this.load();
  }

  load(): void {
    this.loading = true;
    this.service.getAll().subscribe({
      next: (circuitos) => {
        this.circuitos = circuitos;
        this.loading = false;
        this.changeDetector.markForCheck();
      },
      error: () => {
        this.error = 'No se pudieron cargar los circuitos.';
        this.loading = false;
        this.changeDetector.markForCheck();
      },
    });
  }

  openCreate(): void {
    this.dialog.open(CircuitoRapidoDialog, { width: 'min(92vw, 430px)' })
      .afterClosed()
      .subscribe((created) => {
        if (created) this.load();
      });
  }
}
