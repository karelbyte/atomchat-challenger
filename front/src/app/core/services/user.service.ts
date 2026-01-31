import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, map, of } from 'rxjs';
import { environment } from '../../../environments/environment';
import { User } from '../models/user.model';

export interface AuthResponse {
  user: User;
  token: string;
}

@Injectable({ providedIn: 'root' })
export class UserService {
  private readonly baseUrl = `${environment.apiUrl}/users`;

  constructor(private http: HttpClient) {}

  findByEmail(email: string): Observable<AuthResponse | null> {
    return this.http
      .get<{ id: string; email: string; createdAt: string; token: string }>(
        `${this.baseUrl}?email=${encodeURIComponent(email)}`,
        { withCredentials: true },
      )
      .pipe(
        map((r) => ({ user: { id: r.id, email: r.email, createdAt: r.createdAt }, token: r.token })),
        // con fines practicos, en prod debería retornar un error controlado
        catchError(() => of(null)),
      );
  }

  create(email: string): Observable<AuthResponse> {
    return this.http
      .post<{ id: string; email: string; createdAt: string; token: string }>(
        this.baseUrl,
        { email },
        { withCredentials: true },
      )
      .pipe(
        map((r) => ({ user: { id: r.id, email: r.email, createdAt: r.createdAt }, token: r.token })),
      );
  }
}
