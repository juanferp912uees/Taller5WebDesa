import { NestFactory } from '@nestjs/core';
import { DataSource } from 'typeorm';
import bcrypt from 'bcryptjs';
import { AppModule } from './app.module.js';
import { Album } from './albumes/entities/album.entity.js';
import { Etiqueta } from './fotos/entities/etiqueta.entity.js';
import { Foto } from './fotos/entities/foto.entity.js';
import { Rol, Usuario } from './usuarios/entities/usuario.entity.js';

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(AppModule);

  try {
    const ds = app.get(DataSource);

    const usuariosRepo = ds.getRepository(Usuario);
    const adminExistente = await usuariosRepo.findOneBy({
      email: 'admin@album.com',
    });

    const admin =
      adminExistente ??
      (await usuariosRepo.save(
        usuariosRepo.create({
          nombre: 'Admin',
          email: 'admin@album.com',
          password: await bcrypt.hash('Admin12345', 10),
          rol: Rol.ADMIN,
        }),
      ));

    await ds.query(
      'TRUNCATE TABLE fotos_etiquetas, fotos, etiquetas, albumes RESTART IDENTITY CASCADE',
    );

    const albumes = await ds.getRepository(Album).save(
      ['Viajes', 'Guayaquil', 'Naturaleza'].map((nombre) => ({ nombre })),
    );

    const etiquetas = await ds.getRepository(Etiqueta).save(
      ['playa', 'ciudad', 'noche', 'cielo', 'montaña', 'río'].map((texto) => ({
        texto,
      })),
    );

    const azar = <T>(lista: T[]): T =>
      lista[Math.floor(Math.random() * lista.length)];

    for (let i = 1; i <= 20; i++) {
      await ds.getRepository(Foto).save({
        titulo: `Foto ${i}`,
        calificacion: Math.round(Math.random() * 50) / 10,
        ruta: `https://picsum.photos/id/${i * 10}/600/400`,
        album: azar(albumes),
        autor: admin,
        etiquetas: [...new Set([azar(etiquetas), azar(etiquetas)])],
      });
    }

    console.log('✓ Álbumes, etiquetas y 20 fotos insertados');
  } finally {
    await app.close();
  }
}

bootstrap();
