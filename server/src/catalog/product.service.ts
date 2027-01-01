import { Injectable, NotFoundException } from '@nestjs/common';
import type {
  Paginated,
  ProductCard,
  ProductDetail,
  ProductFacets,
} from '../shared/index.js';
import type { ListProductsDto } from './listProducts.dto.js';
import { effectivePrice } from './pricing.js';
import { filterAndSort, type Candidate, type Filters } from './productFilter.js';
import { toCard, toDetail, type CardContext } from './product.mapper.js';
import { ProductsRepository } from './products.repository.js';
import { compareSizes } from './sizes.js';
import { isSoldOut } from './stock.js';

const RELATED_LIMIT = 4;

function emptyPage(query: ListProductsDto): Paginated<ProductCard> {
  const { page, pageSize } = query;
  return { items: [], page, pageSize, totalItems: 0, totalPages: 0 };
}

function sharedCollections(a: Candidate, b: Candidate): number {
  const ids = new Set(a.collections.map((c) => c.collectionId));
  return b.collections.filter((c) => ids.has(c.collectionId)).length;
}

@Injectable()
export class ProductsService {
  constructor(private readonly repository: ProductsRepository) {}

  private async context(): Promise<CardContext> {
    return { ...(await this.repository.findCardSettings()), now: new Date() };
  }

  private async cards(ids: string[], context: CardContext): Promise<ProductCard[]> {
    const records = await this.repository.findByIds(ids);
    return records.map((record) => toCard(record, context));
  }

  async list(query: ListProductsDto): Promise<Paginated<ProductCard>> {
    const { categories, candidates } = await this.repository.findScope();
    const filters: Filters = {
      search: query.q,
      size: query.size,
      color: query.color,
      minPrice: query.minPrice,
      maxPrice: query.maxPrice,
      onSale: query.onSale === 'true',
      featured: query.featured === 'true',
    };

    if (query.category) {
      const category = categories.find((c) => c.slug === query.category);
      if (!category) return emptyPage(query);
      filters.categoryId = category.id;
    }
    if (query.collection) {
      const id = await this.repository.findCollectionId(query.collection);
      if (!id) return emptyPage(query);
      filters.collectionId = id;
    }

    const context = await this.context();
    const found = filterAndSort(candidates, filters, query.sort, context.now);
    const { page, pageSize } = query;
    const ids = found.slice((page - 1) * pageSize, page * pageSize).map((p) => p.id);
    return {
      items: await this.cards(ids, context),
      page,
      pageSize,
      totalItems: found.length,
      totalPages: Math.ceil(found.length / pageSize),
    };
  }

  async facets(): Promise<ProductFacets> {
    const { candidates } = await this.repository.findScope();
    const variants = candidates.flatMap((p) => p.variants).filter((v) => v.stock > 0);
    const colors = new Map(variants.map((v) => [v.color, v.colorHex]));
    const now = new Date();
    const prices = candidates.map((p) => effectivePrice(p, now));
    return {
      sizes: [...new Set(variants.map((v) => v.size))].sort(compareSizes),
      colors: [...colors]
        .map(([name, hex]) => ({ name, hex }))
        .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR')),
      minPriceCents: prices.length ? Math.min(...prices) : 0,
      maxPriceCents: prices.length ? Math.max(...prices) : 0,
    };
  }

  async detail(slug: string): Promise<ProductDetail> {
    const found = await this.repository.findIdBySlug(slug);
    const categories = await this.repository.activeCategories();
    const category = categories.find((c) => c.id === found?.categoryId);
    const [record] = found && category ? await this.repository.findByIds([found.id]) : [];
    if (!record || !category) throw new NotFoundException('Produto não encontrado');
    return toDetail(record, category, await this.context());
  }

  async related(slug: string): Promise<ProductCard[]> {
    const { candidates } = await this.repository.findScope();
    const found = await this.repository.findIdBySlug(slug);
    const current = candidates.find((p) => p.id === found?.id);
    if (!current) throw new NotFoundException('Produto não encontrado');

    const score = (p: Candidate) =>
      (isSoldOut(p.variants) ? 0 : 100) +
      (p.categoryId === current.categoryId ? 10 : 0) +
      sharedCollections(current, p);
    const ids = candidates
      .filter((p) => p.id !== current.id)
      .filter((p) => p.categoryId === current.categoryId || sharedCollections(current, p))
      .sort((a, b) => score(b) - score(a) || a.id.localeCompare(b.id))
      .slice(0, RELATED_LIMIT)
      .map((p) => p.id);
    return this.cards(ids, await this.context());
  }
}
