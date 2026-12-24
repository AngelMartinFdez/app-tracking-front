import { Routes } from '@angular/router';
import { NuevaCarrera } from './carrera/nueva-carrera/nueva-carrera';
import { Historial } from './carrera/historial/historial';
import { Inicio } from './inicio/inicio';
import { CircuitoLista } from './circuito/circuito-lista/circuito-lista';
import { FeedbackPage } from './feedback/feedback-page';
import { FeedbackChangelog } from './feedback/feedback-changelog';
import { PerfilSetup } from './perfil/perfil-setup';
import { profileRequiredGuard } from './perfil/perfil.guard';

export const routes: Routes = [
  { path: 'perfil', component: PerfilSetup },
  { path: 'inicio', component: Inicio, canActivate: [profileRequiredGuard] },
  { path: 'nueva', component: NuevaCarrera, canActivate: [profileRequiredGuard] },
  { path: 'historial', component: Historial, canActivate: [profileRequiredGuard] },
  { path: 'circuitos', component: CircuitoLista, canActivate: [profileRequiredGuard] },
  { path: 'feedback', component: FeedbackPage, canActivate: [profileRequiredGuard] },
  { path: 'feedback/novedades', component: FeedbackChangelog, canActivate: [profileRequiredGuard] },
  { path: '', redirectTo: 'inicio', pathMatch: 'full' },
  { path: '**', redirectTo: 'inicio' },
];
