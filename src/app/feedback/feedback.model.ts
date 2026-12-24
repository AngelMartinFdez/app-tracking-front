export type FeedbackTipo = 'SUGGESTION' | 'BUG';
export type FeedbackEstado = 'NEW' | 'IN_PROGRESS' | 'RESOLVED' | 'DISCARDED';

export interface Feedback {
  id: number;
  tipo: FeedbackTipo;
  titulo: string;
  descripcion: string;
  estado: FeedbackEstado;
  versionApp: string | null;
  pantalla: string | null;
  dispositivo: string | null;
  creadoEn: string;
}

export interface CrearFeedbackRequest {
  tipo: FeedbackTipo;
  titulo: string;
  descripcion: string;
  versionApp?: string;
  pantalla?: string;
  dispositivo?: string;
}
