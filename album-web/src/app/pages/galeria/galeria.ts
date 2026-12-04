import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { FotosService } from '../../services/fotos.service';
import type { Foto } from '../../models';

@Component({
  selector: 'app-galeria',
  imports: [FormsModule],
  templateUrl: './galeria.html',
})
export class Galeria implements OnInit {
  readonly auth = inject(AuthService);
  private readonly fotosService = inject(FotosService);
  readonly fotos = signal<Foto[]>([]);
  readonly total = signal(0);
  readonly pagina = signal(1);
  readonly limite = 9;
  readonly paginas = computed(() =>
    Math.max(1, Math.ceil(this.total() / this.limite)),
  );
  readonly busqueda = signal('');
  readonly error = signal('');

  ngOnInit(): void {
    this.cargar();
  }

  cargar(): void {
    this.error.set('');
    this.fotosService
      .listar({ q: this.busqueda(), page: this.pagina(), limit: this.limite })
      .subscribe({
        next: (resultado) => {
          this.fotos.set(resultado.data);
          this.total.set(resultado.total);
        },
        error: () => this.error.set('No se pudo cargar la galería.'),
      });
  }

  buscar(): void {
    this.pagina.set(1);
    this.cargar();
  }

  cambiarPagina(delta: number): void {
    const siguiente = this.pagina() + delta;
    if (siguiente >= 1 && siguiente <= this.paginas()) {
      this.pagina.set(siguiente);
      this.cargar();
    }
  }

  eliminar(foto: Foto): void {
    if (!confirm(`¿Eliminar la foto «${foto.titulo}»?`)) return;
    this.fotosService.eliminar(foto.id).subscribe({
      next: () => this.cargar(),
      error: () => this.error.set('No tienes permiso para eliminar esta foto.'),
    });
  }
}
