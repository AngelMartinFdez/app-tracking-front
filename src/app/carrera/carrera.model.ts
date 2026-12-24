export type TipoCircuito = 'POPULAR' | 'PROPIO';
export type MomentoDelDia = 'MANANA' | 'TARDE';

export interface CircuitoResumen {
  id: number;
  nombre: string;
  tipo: TipoCircuito;
}

export interface Circuito extends CircuitoResumen {
  distanciaKm: number | null;
}

export interface CrearCircuitoRequest {
  nombre: string;
  tipo: TipoCircuito;
  distanciaKm?: number | null;
}

export interface Carrera {
  id: number;
  circuito: CircuitoResumen;
  fecha: string;
  tiempoSegundos: number;
  distanciaKm: number;
  momentoDelDia: MomentoDelDia;
  edad: number;
}

export interface CrearCarreraRequest {
  circuitoId: number;
  fecha: string;
  tiempoSegundos: number;
  distanciaKm?: number;
  momentoDelDia: MomentoDelDia;
  edad: number;
}
