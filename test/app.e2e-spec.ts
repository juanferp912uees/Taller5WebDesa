import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';
import { configurarApp } from './../src/app.setup.js';

describe.skipIf(!process.env.E2E_DATABASE_URL)('AppController (e2e)', () => {
  let app: INestApplication<App>;
  const databaseOriginal = process.env.DATABASE_URL;
  const nodeEnvOriginal = process.env.NODE_ENV;

  beforeAll(async () => {
    process.env.DATABASE_URL = process.env.E2E_DATABASE_URL;
    process.env.NODE_ENV = 'test';
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    configurarApp(app);
    await app.init();
  });

  it('/ (GET)', () => {
    return request(app.getHttpServer())
      .get('/')
      .expect(200)
      .expect('Hello World!');
  });

  afterAll(async () => {
    await app.close();
    if (databaseOriginal === undefined) delete process.env.DATABASE_URL;
    else process.env.DATABASE_URL = databaseOriginal;
    if (nodeEnvOriginal === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = nodeEnvOriginal;
  });
});
