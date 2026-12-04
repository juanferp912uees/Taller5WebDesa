import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { API_URL } from '../api.config';
import type { Foto, NuevaFoto, Pagina } from '../models';

export interface FiltroFotos {
  min?: number;
  max?: number;
  q?: string;
  page?: number;
  limit?: number;
}

@Injectable({ providedIn: 'root' })
export class FotosService {
  private readonly http = inject(HttpClient);

  listar(filtro: FiltroFotos = {}) {
    let params = new HttpParams();
    for (const [clave, valor] of Object.entries(filtro)) {
      if (valor !== undefined && valor !== '') {
        params = params.set(clave, valor);
      }
    }
    return this.http.get<Pagina<Foto>>(`${API_URL}/fotos`, { params });
  }

  crear(foto: NuevaFoto) {
    return this.http.post<Foto>(`${API_URL}/fotos`, foto);
  }

  eliminar(id: number) {
    return this.http.delete<void>(`${API_URL}/fotos/${id}`);
  }
}
