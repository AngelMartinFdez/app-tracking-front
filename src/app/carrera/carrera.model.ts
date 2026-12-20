export type Route = 'LONG' | 'SHORT' | 'OUTER_LAGOON';
export type TimeOfDay = 'MORNING' | 'AFTERNOON';

export interface Run {
  id: number;
  route: Route;
  date: string;
  timeSeconds: number;
  distanceKm: number;
  timeOfDay: TimeOfDay;
  age: number;
}

export interface CreateRunRequest {
  route: Route;
  date: string;
  timeSeconds: number;
  distanceKm: number;
  timeOfDay: TimeOfDay;
  age: number;
}

export interface RunsPage {
  content: Run[];
  page: number;
  offset: number;
  limit: number;
  totalElements: number;
  totalPages: number;
}
