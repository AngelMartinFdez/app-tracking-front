import { Routes } from '@angular/router';
import { NuevaCarrera } from './carrera/nueva-carrera/nueva-carrera';
import { Historial } from './carrera/historial/historial';

export const routes: Routes = [
  { path: 'nueva', component: NuevaCarrera },
  { path: 'historial', component: Historial },
  { path: '', redirectTo: 'nueva', pathMatch: 'full' },
  { path: '**', redirectTo: 'nueva' },
];
