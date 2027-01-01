import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { FastifyAdapter, type NestFastifyApplication } from '@nestjs/platform-fastify';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module.js';
import { loadEnv } from './config/env.js';

const BODY_LIMIT_BYTES = 100 * 1024;

function setupSwagger(app: NestFastifyApplication): void {
  const config = new DocumentBuilder().setTitle('Vitrine API').build();
  SwaggerModule.setup('api/docs', app, () => SwaggerModule.createDocument(app, config));
}

export async function createApp(): Promise<NestFastifyApplication> {
  const adapter = new FastifyAdapter({ bodyLimit: BODY_LIMIT_BYTES });
  const app = await NestFactory.create<NestFastifyApplication>(AppModule, adapter);
  app.setGlobalPrefix('api');
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );
  if (loadEnv(process.env).NODE_ENV !== 'production') setupSwagger(app);
  app.enableShutdownHooks();
  return app;
}
