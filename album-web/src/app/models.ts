export interface Usuario {
  id: number;
  nombre: string;
  email: string;
  rol: 'admin' | 'usuario';
}

export interface Etiqueta {
  id: number;
  texto: string;
}

export interface Foto {
  id: number;
  titulo: string;
  descripcion: string | null;
  calificacion: number;
  ruta: string;
  etiquetas: Etiqueta[];
  fotografo: string | null;
}

export interface Pagina<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
}

export interface NuevaFoto {
  titulo: string;
  descripcion?: string;
  calificacion: number;
  ruta: string;
  etiquetas?: string[];
}

export interface Credenciales {
  email: string;
  password: string;
}
