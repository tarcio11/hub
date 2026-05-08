import { registerAs } from '@nestjs/config';

export const databaseConfig = registerAs('database', () => ({
  host: process.env.DB_HOST ?? 'localhost',
  port: Number.parseInt(process.env.DB_PORT ?? '5432', 10),
  username: process.env.DB_USERNAME ?? 'integra_hub',
  password: process.env.DB_PASSWORD ?? 'integra_hub',
  database: process.env.DB_NAME ?? 'integra_hub',
  ssl: (process.env.DB_SSL ?? 'false') === 'true',
  poolSize: Number.parseInt(process.env.DB_POOL_SIZE ?? '10', 10),
  runMigrations: (process.env.DB_MIGRATIONS_RUN ?? 'false') === 'true',
}));
