export type TipoCircuito = 'POPULAR' | 'PROPIO';

export interface Circuito {
  id: number;
  nombre: string;
  tipo: TipoCircuito;
  distanciaKm: number | null;
}

export interface CrearCircuitoRequest {
  nombre: string;
  tipo: TipoCircuito;
  distanciaKm?: number | null;
}
