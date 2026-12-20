import { Route } from './carrera.model';

export const ROUTE_LABELS: Record<Route, string> = {
  LONG: 'Largo',
  SHORT: 'Corto',
  OUTER_LAGOON: 'Laguna exterior',
};

export const ROUTE_COLORS: Record<Route, string> = {
  LONG: '#1976d2',
  SHORT: '#ef6c00',
  OUTER_LAGOON: '#6750a4',
};

export const ROUTE_OPTIONS: { value: Route; label: string }[] = [
  { value: 'LONG', label: ROUTE_LABELS.LONG },
  { value: 'SHORT', label: ROUTE_LABELS.SHORT },
  { value: 'OUTER_LAGOON', label: ROUTE_LABELS.OUTER_LAGOON },
];
