import { ConfigService } from '@nestjs/config';
import { join } from 'node:path';
import type { DataSourceOptions } from 'typeorm';

type Entorno = NodeJS.ProcessEnv | ConfigService;

function leer(entorno: Entorno, clave: string): string | undefined {
  return entorno instanceof ConfigService
    ? entorno.get<string>(clave)
    : entorno[clave];
}

export function opcionesBD(entorno: Entorno = process.env): DataSourceOptions {
  const produccion = leer(entorno, 'NODE_ENV') === 'production';
  const databaseUrl = leer(entorno, 'DATABASE_URL');

  return {
    type: 'postgres',
    ...(databaseUrl
      ? {
          url: databaseUrl,
          ...(produccion ? { ssl: { rejectUnauthorized: false } } : {}),
        }
      : {
          host: leer(entorno, 'DB_HOST'),
          port: Number(leer(entorno, 'DB_PORT') ?? 5432),
          username: leer(entorno, 'DB_USER'),
          password: leer(entorno, 'DB_PASSWORD'),
          database: leer(entorno, 'DB_NAME'),
        }),
    entities: [join(import.meta.dirname, '../**/*.entity.{ts,js}')],
    migrations: [join(import.meta.dirname, '../migrations/*.{ts,js}')],
    synchronize: !produccion,
    migrationsRun: produccion,
  };
}
