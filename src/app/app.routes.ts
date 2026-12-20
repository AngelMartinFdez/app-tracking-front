import { Routes } from '@angular/router';
import { NuevaCarrera } from './carrera/nueva-carrera/nueva-carrera';
import { Historial } from './carrera/historial/historial';
import { Inicio } from './inicio/inicio';

export const routes: Routes = [
  { path: 'inicio', component: Inicio },
  { path: 'nueva', component: NuevaCarrera },
  { path: 'historial', component: Historial },
  { path: '', redirectTo: 'inicio', pathMatch: 'full' },
  { path: '**', redirectTo: 'inicio' },
];
