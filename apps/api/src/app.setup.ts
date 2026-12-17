import { ValidationPipe, type INestApplication } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

function normalizeSwaggerPath(rawPath: string): string {
  const trimmed = rawPath.trim().replace(/^\/+/, '').replace(/\/+$/, '');
  return trimmed.length > 0 ? trimmed : 'docs';
}

export function configureApplication(app: INestApplication): void {
  const configService = app.get(ConfigService);
  const corsOrigin = configService.get<string>('CORS_ORIGIN') ?? 'http://localhost:3000';
  const swaggerPath = normalizeSwaggerPath(configService.get<string>('SWAGGER_PATH') ?? 'docs');

  app.setGlobalPrefix('api');
  app.enableCors({
    origin: corsOrigin
      .split(',')
      .map((origin) => origin.trim())
      .filter((origin) => origin.length > 0),
    credentials: true,
  });
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  const swaggerConfig = new DocumentBuilder()
    .setTitle('FlowForge API')
    .setDescription(
      'REST API for the FlowForge MVP foundation. Register, sign in, sign out and fetch the current user. Workflow design, execution and organization modules are planned for upcoming milestones.',
    )
    .setVersion('0.2.0')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        description:
          'JWT access token returned by POST /api/auth/login or POST /api/auth/register.',
      },
      'bearer',
    )
    .addCookieAuth(
      'flowforge_token',
      {
        type: 'apiKey',
        in: 'cookie',
        description: 'httpOnly auth cookie set automatically by register/login.',
      },
      'cookie',
    )
    .addTag('Health', 'API availability and database connectivity')
    .addTag('Auth', 'Registration, login, logout and current user')
    .build();

  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup(swaggerPath, app, document, {
    customSiteTitle: 'FlowForge API Docs',
    swaggerOptions: {
      persistAuthorization: true,
      displayRequestDuration: true,
    },
    useGlobalPrefix: false,
  });
}
