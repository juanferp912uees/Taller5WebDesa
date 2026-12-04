import { HttpClient } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { tap } from 'rxjs';
import { API_URL } from '../api.config';
import type { Credenciales } from '../models';

interface RespuestaLogin {
  access_token: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly tokenActual = signal<string | null>(
    localStorage.getItem('access_token'),
  );

  readonly token = this.tokenActual.asReadonly();
  readonly autenticado = computed(() => Boolean(this.tokenActual()));

  login(credenciales: Credenciales) {
    return this.http
      .post<RespuestaLogin>(`${API_URL}/auth/login`, credenciales)
      .pipe(
        tap(({ access_token }) => {
          localStorage.setItem('access_token', access_token);
          this.tokenActual.set(access_token);
        }),
      );
  }

  logout(): void {
    localStorage.removeItem('access_token');
    this.tokenActual.set(null);
    void this.router.navigate(['/login']);
  }
}
