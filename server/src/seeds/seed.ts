import type { Database } from '../database/client.js';
import { seedProducts, type SeedProduct } from './data.js';

type Tx = Parameters<Parameters<Database['transaction']>[0]>[0];
type IdBySlug = Map<string, string>;

const DAY_MS = 24 * 60 * 60 * 1000;

const sizeGuide = {
  name: 'Tabela geral',
  content: {
    columns: ['Tamanho', 'Busto (cm)', 'Cintura (cm)'],
    rows: [
      ['P', '86-90', '66-70'],
      ['M', '91-96', '71-76'],
      ['G', '97-102', '77-82'],
    ],
  },
};

const categories = [
  { name: 'Vestidos', slug: 'vestidos' },
  { name: 'Blusas', slug: 'blusas' },
  { name: 'Calças', slug: 'calcas' },
  { name: 'Jaquetas', slug: 'jaquetas' },
];

const collections = [
  { name: 'Verão', slug: 'verao' },
  { name: 'Essenciais', slug: 'essenciais' },
  { name: 'Festa', slug: 'festa' },
];

function idOf(ids: IdBySlug, slug: string): string {
  const id = ids.get(slug);
  if (!id) throw new Error(`Seed: slug desconhecido ${slug}`);
  return id;
}

function promoFields(promo: SeedProduct['promo'], now: number) {
  if (!promo) return {};
  return {
    promoPriceCents: promo.priceCents,
    promoStartsAt: new Date(now + promo.startsInDays * DAY_MS),
    promoEndsAt: new Date(now + promo.endsInDays * DAY_MS),
  };
}

async function createCategories(tx: Tx): Promise<IdBySlug> {
  const guide = await tx.orm.public.SizeGuide.create(sizeGuide);
  const ids: IdBySlug = new Map();
  for (const [sortOrder, category] of categories.entries()) {
    const data = { ...category, sortOrder, sizeGuideId: guide.id };
    ids.set(category.slug, (await tx.orm.public.Category.create(data)).id);
  }
  return ids;
}

async function createCollections(tx: Tx): Promise<IdBySlug> {
  const ids: IdBySlug = new Map();
  for (const [sortOrder, collection] of collections.entries()) {
    const data = { ...collection, sortOrder, backgroundKey: 'placeholders/scene.svg' };
    ids.set(collection.slug, (await tx.orm.public.Collection.create(data)).id);
  }
  return ids;
}

async function createProduct(
  tx: Tx,
  item: SeedProduct,
  categoryId: string,
): Promise<string> {
  const product = await tx.orm.public.Product.create({
    name: item.name,
    slug: item.slug,
    description: `${item.name}: peça de exemplo para desenvolvimento.`,
    status: item.status ?? 'ACTIVE',
    priceCents: item.priceCents,
    isFeatured: item.isFeatured ?? false,
    isNew: item.isNew ?? false,
    categoryId,
    ...promoFields(item.promo, Date.now()),
  });

  for (const size of item.sizes) {
    await tx.orm.public.ProductVariant.create({
      productId: product.id,
      size,
      color: item.color.name,
      colorHex: item.color.hex,
      stock: item.stockPerSize,
    });
  }

  await tx.orm.public.ProductImage.create({
    productId: product.id,
    storageKey: 'placeholders/piece.svg',
    alt: item.name,
    kind: 'CUTOUT',
    isPrimary: true,
  });
  return product.id;
}

async function createStoreContent(tx: Tx): Promise<void> {
  await tx.orm.public.StoreSettings.create({
    id: 1,
    storeName: 'Loja de Exemplo',
    whatsappNumber: '5500000000000',
    openingHours: 'Seg a sáb, 9h às 18h',
    exchangePolicy: 'Trocas em até 7 dias com etiqueta.',
  });
  await tx.orm.public.Banner.create({
    title: 'Coleção de Verão',
    imageKey: 'placeholders/scene.svg',
    linkUrl: '/colecao/verao',
  });
  await tx.orm.public.Announcement.create({ message: 'Peças novas toda semana!' });
}

export async function seedDatabase(db: Database): Promise<boolean> {
  const existing = await db.orm.public.Category.select('id').first();
  if (existing) return false;

  await db.transaction(async (tx) => {
    const categoryIds = await createCategories(tx);
    const collectionIds = await createCollections(tx);

    for (const item of seedProducts) {
      const productId = await createProduct(tx, item, idOf(categoryIds, item.category));
      for (const slug of item.collections) {
        const collectionId = idOf(collectionIds, slug);
        await tx.orm.public.ProductCollection.create({ productId, collectionId });
      }
    }

    await createStoreContent(tx);
  });
  return true;
}
