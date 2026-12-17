import 'reflect-metadata';
import { DataSource } from 'typeorm';
import { loadApiEnv } from '../config/env-paths.js';
import { User } from '../users/user.entity.js';
import { CreateInitialSchema1797500000000 } from './migrations/1797500000000-CreateInitialSchema.js';

loadApiEnv();

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  throw new Error(
    'DATABASE_URL is required to run database commands. Copy apps/api/.env.example to apps/api/.env.',
  );
}

/**
 * Standalone DataSource used by the TypeORM CLI and seed/reset scripts.
 * Kept as the module's only export because the TypeORM CLI requires exactly
 * one DataSource export per data-source file.
 */
export default new DataSource({
  type: 'postgres',
  url: databaseUrl,
  entities: [User],
  migrations: [CreateInitialSchema1797500000000],
  synchronize: false,
});
