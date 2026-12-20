import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ApiErrorService {
  readonly error = new Subject<{ status: number; message: string; url: string }>();
}
