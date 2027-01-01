import type { ProductCard, ProductDetail } from '../shared/index.js';
import { toMediaUrl } from '../common/mediaUrl.js';
import { activeSalePrice, discountPercent, type PriceFields } from './pricing.js';
import { compareSizes } from './sizes.js';
import { isLowStock, isNewProduct, isSoldOut } from './stock.js';

export interface ProductRecord extends PriceFields {
  id: string;
  slug: string;
  name: string;
  description: string;
  isNew: boolean;
  backgroundKey: string | null;
  createdAt: Date;
  variants: {
    id: string;
    size: string;
    color: string;
    colorHex: string | null;
    stock: number;
  }[];
  images: {
    storageKey: string;
    alt: string;
    kind: 'GALLERY' | 'CUTOUT';
    isPrimary: boolean;
  }[];
  collections: {
    collection: { backgroundKey: string | null; isActive: boolean } | null;
  }[];
}

export interface CardContext {
  now: Date;
  newProductDays: number;
  lowStockThreshold: number;
}

function backgroundKey(product: ProductRecord): string | null {
  if (product.backgroundKey) return product.backgroundKey;
  const link = product.collections.find(
    (item) => item.collection?.isActive && item.collection.backgroundKey,
  );
  return link?.collection?.backgroundKey ?? null;
}

export function toCard(product: ProductRecord, context: CardContext): ProductCard {
  const image = product.images.find((item) => item.isPrimary) ?? product.images[0];
  const background = backgroundKey(product);
  return {
    id: product.id,
    slug: product.slug,
    name: product.name,
    priceCents: product.priceCents,
    salePriceCents: activeSalePrice(product, context.now),
    discountPercent: discountPercent(product, context.now),
    isNew: isNewProduct(product, context.newProductDays, context.now),
    isLowStock: isLowStock(product.variants, context.lowStockThreshold),
    isSoldOut: isSoldOut(product.variants),
    imageUrl: image ? toMediaUrl(image.storageKey) : null,
    imageAlt: image?.alt ?? product.name,
    backgroundUrl: background ? toMediaUrl(background) : null,
  };
}

export function toDetail(
  product: ProductRecord,
  category: { name: string; slug: string },
  context: CardContext,
): ProductDetail {
  const card = toCard(product, context);
  return {
    ...card,
    description: product.description,
    promoEndsAt:
      card.salePriceCents === null ? null : (product.promoEndsAt?.toISOString() ?? null),
    category: { name: category.name, slug: category.slug },
    images: product.images.map((image) => ({
      url: toMediaUrl(image.storageKey),
      alt: image.alt,
      kind: image.kind,
    })),
    variants: [...product.variants]
      .sort((a, b) => compareSizes(a.size, b.size) || a.color.localeCompare(b.color))
      .map(({ id, size, color, colorHex, stock }) => ({
        id,
        size,
        color,
        colorHex,
        inStock: stock > 0,
      })),
  };
}
