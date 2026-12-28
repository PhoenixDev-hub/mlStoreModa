import { NestFactory } from '@nestjs/core';
import { NestFastifyApplication, FastifyAdapter } from '@nestjs/platform-fastify';
import { AppModule } from './app.module.js';

const BODY_LIMIT_BYTES = 1024 * 1024 * 10;

export async function createApp(): Promise<NestFastifyApplication> {
    const adapter = new FastifyAdapter({ bodyLimit: BODY_LIMIT_BYTES });
    const app = await NestFactory.create<NestFastifyApplication>(AppModule, adapter);
    app.setGlobalPrefix('api');
    app.enableShutdownHooks();
    return app;
}
