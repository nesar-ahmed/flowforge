import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AuthModule } from './auth/auth.module.js';
import { apiEnvFilePath } from './config/env-paths.js';
import { DatabaseModule } from './database/database.module.js';
import { HealthModule } from './health/health.module.js';
import { SeedsModule } from './seeds/seeds.module.js';
import { UsersModule } from './users/users.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: apiEnvFilePath,
      cache: true,
    }),
    DatabaseModule,
    HealthModule,
    UsersModule,
    AuthModule,
    SeedsModule,
  ],
})
export class AppModule {}
