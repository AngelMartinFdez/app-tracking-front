import { Component, inject } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { environment } from '../../environments/environment';
import { FeedbackDraftService } from './feedback-draft.service';
import { FeedbackService } from './feedback.service';
import {
  CrearFeedbackRequest,
  Feedback,
  FeedbackEstado,
  FeedbackTipo,
} from './feedback.model';

@Component({
  selector: 'app-feedback-page',
  imports: [
    DatePipe,
    ReactiveFormsModule,
    RouterLink,
    MatButtonModule,
    MatButtonToggleModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
  ],
  templateUrl: './feedback-page.html',
  styleUrl: './feedback-page.css',
})
export class FeedbackPage {
  private readonly service = inject(FeedbackService);
  private readonly drafts = inject(FeedbackDraftService);
  private readonly route = inject(ActivatedRoute);

  readonly estados: FeedbackEstado[] = ['NUEVO', 'EN_CURSO', 'RESUELTO', 'DESCARTADO'];
  readonly tipos: FeedbackTipo[] = ['SUGERENCIA', 'BUG'];

  filterTipo = new FormControl<FeedbackTipo | ''>('');
  filterEstado = new FormControl<FeedbackEstado | ''>('');

  items: Feedback[] = [];
  pendingDrafts: CrearFeedbackRequest[] = [];
  sending = false;
  message = '';
  error = '';

  readonly form = new FormGroup({
    tipo: new FormControl<FeedbackTipo>('SUGERENCIA', Validators.required),
    titulo: new FormControl('', [Validators.required, Validators.maxLength(100)]),
    descripcion: new FormControl('', [Validators.required, Validators.maxLength(2000)]),
  });

  readonly versionApp = environment.appVersion;
  readonly pantalla = this.route.snapshot.queryParamMap.get('pantalla') ?? 'app';
  readonly dispositivo = navigator.userAgent;

  constructor() {
    const tipo = this.route.snapshot.queryParamMap.get('tipo') as FeedbackTipo | null;
    const descripcion = this.route.snapshot.queryParamMap.get('descripcion');
    if (tipo === 'BUG' || tipo === 'SUGERENCIA') this.form.patchValue({ tipo });
    if (descripcion) this.form.patchValue({ descripcion });
    this.load();
    void this.loadDrafts();
    window.addEventListener('online', () => void this.retryDrafts());
  }

  load(): void {
    this.service
      .getAll({
        tipo: this.filterTipo.value || undefined,
        estado: this.filterEstado.value || undefined,
        orden: 'desc',
      })
      .subscribe({
        next: (items) => (this.items = items),
        error: () => (this.error = 'No se pudo cargar la lista de feedback.'),
      });
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const value = this.form.getRawValue();
    const request: CrearFeedbackRequest = {
      tipo: value.tipo!,
      titulo: value.titulo!,
      descripcion: value.descripcion!,
      versionApp: this.versionApp,
      pantalla: this.pantalla,
      dispositivo: this.dispositivo,
    };
    this.send(request);
  }

  updateEstado(item: Feedback, estado: FeedbackEstado): void {
    this.service.updateEstado(item.id, estado).subscribe({
      next: (updated) => {
        item.estado = updated.estado;
      },
      error: () => (this.error = 'No se pudo cambiar el estado.'),
    });
  }

  async retryDrafts(): Promise<void> {
    if (!navigator.onLine) return;
    const drafts = await this.drafts.getDrafts();
    for (let index = drafts.length - 1; index >= 0; index--) {
      await new Promise<void>((resolve, reject) => {
        this.service.create(drafts[index]).subscribe({
          next: async () => {
            await this.drafts.removeDraft(index);
            resolve();
          },
          error: () => reject(),
        });
      }).catch(() => undefined);
    }
    await this.loadDrafts();
    this.load();
  }

  private send(request: CrearFeedbackRequest): void {
    this.sending = true;
    this.message = '';
    this.error = '';
    this.service.create(request).subscribe({
      next: () => {
        this.sending = false;
        this.message = 'Comentario enviado.';
        this.form.patchValue({ titulo: '', descripcion: '' });
        this.load();
      },
      error: async () => {
        this.sending = false;
        await this.drafts.saveDraft(request);
        await this.loadDrafts();
        this.message = 'No se pudo enviar. El borrador quedó guardado y se reintentará al volver la conexión.';
      },
    });
  }

  private async loadDrafts(): Promise<void> {
    this.pendingDrafts = await this.drafts.getDrafts();
  }
}
