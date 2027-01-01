import 'reflect-metadata';
import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';

describe('API without a database', () => {
  let app: NestFastifyApplication;

  beforeAll(async () => {
    // Porta sem nada escutando: simula o banco fora do ar.
    process.env['DATABASE_URL'] = 'postgresql://user:topsecret@127.0.0.1:1/db';
    app = await createApp();
    await app.init();
    await app.getHttpAdapter().getInstance().ready();
  });

  afterAll(async () => {
    await app.close();
  });

  it('answers 503 on health without leaking details', async () => {
    const response = await app.inject({ method: 'GET', url: '/api/health' });

    expect(response.statusCode).toBe(503);
    expect(response.body).not.toMatch(/topsecret|127\.0\.0\.1|prisma|stack/i);
  });

  it('answers 404 without a stack trace on unknown routes', async () => {
    const response = await app.inject({ method: 'GET', url: '/api/nope' });

    expect(response.statusCode).toBe(404);
    expect(response.json()).not.toHaveProperty('stack');
  });
});

describe('API docs', () => {
  async function docsStatus(nodeEnv: string): Promise<number> {
    process.env['DATABASE_URL'] = 'postgresql://user:pass@127.0.0.1:1/db';
    process.env['NODE_ENV'] = nodeEnv;
    const app = await createApp();
    await app.init();
    await app.getHttpAdapter().getInstance().ready();
    const response = await app.inject({ method: 'GET', url: '/api/docs-json' });
    await app.close();
    return response.statusCode;
  }

  it('is served in development and hidden in production', async () => {
    expect(await docsStatus('development')).toBe(200);
    expect(await docsStatus('production')).toBe(404);
  });
});
