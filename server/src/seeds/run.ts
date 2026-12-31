import 'dotenv/config';
import { loadEnv } from '../config/env.js';
import { createDatabase } from '../database/client.js';
import { seedDatabase } from './seed.js';

const env = loadEnv(process.env);
if (env.NODE_ENV === 'production') {
  throw new Error('O seed de exemplo não pode rodar em produção.');
}

const db = createDatabase(env.DATABASE_URL);
try {
  const created = await seedDatabase(db);
  console.log(created ? 'Seed concluído.' : 'Banco já tem dados; nada foi alterado.');
} finally {
  await db.close();
}
