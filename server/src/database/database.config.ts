
import type { DataSourceOptions } from 'typeorm';
import { entities } from './entities/index.js';

export function databaseOptions(
  env: NodeJS.ProcessEnv = process.env,
): DataSourceOptions {
  const required = [
    'DB_HOST',
    'DB_USER',
    'DB_PASSWORD',
    'DB_NAME',
  ] as const;

  for (const key of required) {
    if (!env[key]?.trim()) {
      throw new Error(`${key} is not configured`);
    }
  }

  const port = Number(env.DB_PORT ?? 5432);

  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('DB_PORT must be an integer between 1 and 65535');
  }

  return {
    type: 'postgres',
    host: env.DB_HOST,
    port,
    username: env.DB_USER,
    password: env.DB_PASSWORD,
    database: env.DB_NAME,
    entities,
    migrations: ['dist/database/migrations/*.js'],
    synchronize: false,
  };
}
