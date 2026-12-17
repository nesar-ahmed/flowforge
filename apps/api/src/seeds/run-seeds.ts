import 'reflect-metadata';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { DataSource } from 'typeorm';
import { AppModule } from '../app.module.js';
import { SeedsService } from './seeds.service.js';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.createApplicationContext(AppModule, {
    logger: ['error', 'warn', 'log'],
  });

  try {
    const dataSource = app.get(DataSource);
    const pendingMigrations = await dataSource.runMigrations();
    if (pendingMigrations.length > 0) {
      console.log(`Applied ${pendingMigrations.length} pending migration(s).`);
    }

    const result = await app.get(SeedsService).seed();
    const demoPassword =
      app.get(ConfigService).get<string>('SEED_DEMO_PASSWORD') ?? 'FlowForgeDemo123!';
    console.log('Seed complete: demo account is ready.');
    console.log(`Demo login: ${result.email} / ${demoPassword}`);
  } finally {
    await app.close();
  }
}

void bootstrap();
