import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import bcrypt from 'bcryptjs';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import type { Repository } from 'typeorm';
import { AppModule } from '../src/app.module.js';
import { configurarApp } from '../src/app.setup.js';
import { Rol, Usuario } from '../src/usuarios/entities/usuario.entity.js';

describe.skipIf(!process.env.E2E_DATABASE_URL)('API de fotos (e2e)', () => {
  let app: INestApplication<App>;
  let tokenAdmin: string;
  const databaseOriginal = process.env.DATABASE_URL;
  const nodeEnvOriginal = process.env.NODE_ENV;
  const jwtOriginal = process.env.JWT_SECRET;
  const emailAdmin = 'admin-e2e@album.com';

  beforeAll(async () => {
    process.env.DATABASE_URL = process.env.E2E_DATABASE_URL;
    process.env.NODE_ENV = 'test';
    process.env.JWT_SECRET ??= 'secreto-solo-para-pruebas-e2e';

    const moduleFixture = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleFixture.createNestApplication();
    configurarApp(app);
    await app.init();

    const usuariosRepo = app.get<Repository<Usuario>>(getRepositoryToken(Usuario));
    const admin =
      (await usuariosRepo.findOneBy({ email: emailAdmin })) ??
      usuariosRepo.create({ email: emailAdmin });
    admin.nombre = 'Admin e2e';
    admin.email = emailAdmin;
    admin.password = await bcrypt.hash('Admin12345', 10);
    admin.rol = Rol.ADMIN;
    await usuariosRepo.save(admin);

    const respuesta = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({ email: emailAdmin, password: 'Admin12345' })
      .expect(200);
    tokenAdmin = respuesta.body.access_token as string;
  });

  afterAll(async () => {
    await app.close();
    if (databaseOriginal === undefined) delete process.env.DATABASE_URL;
    else process.env.DATABASE_URL = databaseOriginal;
    if (nodeEnvOriginal === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = nodeEnvOriginal;
    if (jwtOriginal === undefined) delete process.env.JWT_SECRET;
    else process.env.JWT_SECRET = jwtOriginal;
  });

  it('devuelve 404 para una foto inexistente', async () => {
    await request(app.getHttpServer()).get('/api/fotos/2147483647').expect(404);
  });

  it('rechaza crear fotos sin token', async () => {
    await request(app.getHttpServer())
      .post('/api/fotos')
      .send({ titulo: 'Foto sin sesión' })
      .expect(401);
  });

  it('valida los datos de una foto', async () => {
    await request(app.getHttpServer())
      .post('/api/fotos')
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({ titulo: '', ruta: 'no-es-url', calificacion: 10 })
      .expect(400);
  });

  it('lista fotos con paginación', async () => {
    const respuesta = await request(app.getHttpServer())
      .get('/api/fotos?page=1&limit=2')
      .expect(200);

    expect(respuesta.body).toMatchObject({ page: 1, limit: 2 });
    expect(Array.isArray(respuesta.body.data)).toBe(true);
  });

  it('crea y elimina una foto con permiso de administrador', async () => {
    const creada = await request(app.getHttpServer())
      .post('/api/fotos')
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({
        titulo: `Prueba e2e ${Date.now()}`,
        ruta: 'https://example.com/foto-e2e.jpg',
        calificacion: 4,
        etiquetas: ['e2e'],
      })
      .expect(201);

    await request(app.getHttpServer())
      .delete(`/api/fotos/${creada.body.id as number}`)
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .expect(204);
  });
});
