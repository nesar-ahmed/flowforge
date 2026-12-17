import 'reflect-metadata';
import AppDataSource from '../database/data-source.js';

async function resetDatabase(): Promise<void> {
  await AppDataSource.initialize();
  try {
    await AppDataSource.dropDatabase();
    console.log('Database schema dropped.');
    await AppDataSource.runMigrations();
    console.log('Migrations applied.');
  } finally {
    if (AppDataSource.isInitialized) {
      await AppDataSource.destroy();
    }
  }
}

resetDatabase().catch((error: unknown) => {
  console.error('Database reset failed:', error);
  process.exitCode = 1;
});
