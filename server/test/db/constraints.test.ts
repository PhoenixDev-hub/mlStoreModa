import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { afterAll, describe, expect, it } from 'vitest';
import { loadEnv } from '../../src/config/env.js';
import { createDatabase, type Database } from '../../src/database/client.js';

const envFile = fileURLToPath(new URL('../../../.env', import.meta.url));
if (existsSync(envFile)) process.loadEnvFile(envFile);

const db = createDatabase(loadEnv(process.env).DATABASE_URL);
type Tx = Parameters<Parameters<Database['transaction']>[0]>[0];

class Rollback extends Error {}

async function rolledBack(work: (tx: Tx) => Promise<unknown>): Promise<void> {
  try {
    await db.transaction(async (tx) => {
      await work(tx);
      throw new Rollback();
    });
  } catch (error) {
    if (!(error instanceof Rollback)) throw error;
  }
}

async function createProduct(tx: Tx, overrides: { priceCents?: number } = {}) {
  const category = await tx.orm.public.Category.create({ name: 'T', slug: 'zz-test' });
  return tx.orm.public.Product.create({
    name: 'Teste',
    slug: 'zz-test-product',
    description: 'x',
    priceCents: 1000,
    categoryId: category.id,
    ...overrides,
  });
}

const DAY_MS = 24 * 60 * 60 * 1000;

afterAll(async () => {
  await db.close();
});

describe('database constraints', () => {
  it('accepts a valid product and starts it as draft', async () => {
    await rolledBack(async (tx) => {
      expect((await createProduct(tx)).status).toBe('DRAFT');
    });
  });

  it('rejects a price of zero', async () => {
    await expect(
      rolledBack((tx) => createProduct(tx, { priceCents: 0 })),
    ).rejects.toThrow('product_price_positive');
  });

  it.each([
    ['not lower than the price', { promoPriceCents: 1000, endsInDays: 1 }],
    ['ending before it starts', { promoPriceCents: 500, endsInDays: -1 }],
  ])('rejects a promotion %s', async (_, { promoPriceCents, endsInDays }) => {
    const work = rolledBack(async (tx) => {
      const product = await createProduct(tx);
      await tx.orm.public.Product.where({ id: product.id }).updateFirst({
        promoPriceCents,
        promoStartsAt: new Date(),
        promoEndsAt: new Date(Date.now() + endsInDays * DAY_MS),
      });
    });

    await expect(work).rejects.toThrow('product_promo_valid');
  });

  it('rejects a promotion without an end date', async () => {
    const work = rolledBack(async (tx) => {
      const product = await createProduct(tx);
      await tx.orm.public.Product.where({ id: product.id }).updateFirst({
        promoPriceCents: 500,
      });
    });

    await expect(work).rejects.toThrow('product_promo_valid');
  });

  it('rejects negative stock', async () => {
    const work = rolledBack(async (tx) => {
      const { id } = await createProduct(tx);
      const variant = { productId: id, size: 'M', color: 'Azul', stock: -1 };
      await tx.orm.public.ProductVariant.create(variant);
    });

    await expect(work).rejects.toThrow('variant_stock_not_negative');
  });

  it('rejects a second primary image', async () => {
    const work = rolledBack(async (tx) => {
      const { id } = await createProduct(tx);
      const image = { productId: id, storageKey: 'a', alt: 'a', isPrimary: true };
      await tx.orm.public.ProductImage.create(image);
      await tx.orm.public.ProductImage.create(image);
    });

    await expect(work).rejects.toThrow('product_image_one_primary');
  });

  it('rejects a javascript: banner link', async () => {
    const work = rolledBack((tx) =>
      tx.orm.public.Banner.create({
        title: 't',
        imageKey: 'k',
        linkUrl: 'javascript:alert(1)',
      }),
    );

    await expect(work).rejects.toThrow('banner_link_safe');
  });
});
