import { Routes } from '@angular/router';
import { NuevaCarrera } from './carrera/nueva-carrera/nueva-carrera';
import { Historial } from './carrera/historial/historial';
import { Inicio } from './inicio/inicio';
import { CircuitoLista } from './circuito/circuito-lista/circuito-lista';
import { FeedbackPage } from './feedback/feedback-page';

export const routes: Routes = [
  { path: 'inicio', component: Inicio },
  { path: 'nueva', component: NuevaCarrera },
  { path: 'historial', component: Historial },
  { path: 'circuitos', component: CircuitoLista },
  { path: 'feedback', component: FeedbackPage },
  { path: '', redirectTo: 'inicio', pathMatch: 'full' },
  { path: '**', redirectTo: 'inicio' },
];
