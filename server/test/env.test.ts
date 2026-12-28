import { describe, expect, it } from 'vitest';
import { loadEnv } from '../src/config/env.js';

const DATABASE_URL = 'postgresql://user:pass@127.0.0.1:5432/db';

describe('loadEnv', () => {
  it('applies safe defaults', () => {
    const env = loadEnv({ DATABASE_URL });

    expect(env).toMatchObject({ HOST: '127.0.0.1', PORT: 3000 });
  });

  it('fails when DATABASE_URL is missing', () => {
    expect(() => loadEnv({})).toThrow('DATABASE_URL');
  });

  it('never includes the invalid value in the error', () => {
    const load = () => loadEnv({ DATABASE_URL: 'mysql://root:topsecret@host/db' });

    expect(load).toThrow('DATABASE_URL');
    expect(load).not.toThrow('topsecret');
  });
});
