import { Component, inject } from '@angular/core';
import { DatePipe } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { RouterLink } from '@angular/router';
import { FeedbackService } from './feedback.service';
import { Feedback } from './feedback.model';

@Component({
  selector: 'app-feedback-changelog',
  imports: [DatePipe, MatButtonModule, RouterLink],
  templateUrl: './feedback-changelog.html',
  styleUrl: './feedback-changelog.css',
})
export class FeedbackChangelog {
  private readonly service = inject(FeedbackService);

  items: Feedback[] = [];
  error = '';

  constructor() {
    this.service.getAll({ orden: 'desc' }).subscribe({
      next: (items) => (this.items = items),
      error: () => (this.error = 'No se pudo cargar el estado de los comentarios.'),
    });
  }

  isSolved(item: Feedback): boolean {
    return item.estado === 'RESOLVED';
  }
}
