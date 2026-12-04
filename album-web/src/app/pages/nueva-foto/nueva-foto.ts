import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { FotosService } from '../../services/fotos.service';

@Component({
  selector: 'app-nueva-foto',
  imports: [ReactiveFormsModule],
  templateUrl: './nueva-foto.html',
})
export class NuevaFoto {
  private readonly fb = inject(FormBuilder);
  private readonly fotosService = inject(FotosService);
  private readonly router = inject(Router);
  readonly error = signal('');
  readonly formulario = this.fb.nonNullable.group({
    titulo: ['', [Validators.required, Validators.maxLength(100)]],
    descripcion: [''],
    calificacion: [0, [Validators.min(0), Validators.max(5)]],
    ruta: ['', [Validators.required, Validators.pattern(/^https?:\/\/.+/)]],
    etiquetas: [''],
  });

  guardar(): void {
    this.error.set('');
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      return;
    }
    const datos = this.formulario.getRawValue();
    this.fotosService
      .crear({
        ...datos,
        etiquetas: datos.etiquetas
          .split(',')
          .map((etiqueta) => etiqueta.trim())
          .filter(Boolean),
      })
      .subscribe({
        next: () => void this.router.navigate(['/']),
        error: (respuesta: { error?: { message?: string | string[] } }) => {
          const mensaje = respuesta.error?.message;
          this.error.set(
            Array.isArray(mensaje)
              ? mensaje.join(', ')
              : (mensaje ?? 'No se pudo guardar la foto.'),
          );
        },
      });
  }
}
