import { Inject, Injectable } from '@nestjs/common';
import type { Database } from '../database/client.js';
import { DATABASE } from '../database/database.module.js';

@Injectable()
export class ProductsRepository {
  constructor(@Inject(DATABASE) private readonly db: Database) {}

  activeCategories() {
    return this.db.orm.public.Category.where((c) => c.isActive.eq(true))
      .orderBy((c) => c.sortOrder.asc())
      .all();
  }

  async findScope() {
    const categories = await this.activeCategories();
    const categoryIds = categories.map((category) => category.id);
    const candidates =
      categoryIds.length === 0
        ? []
        : await this.db.orm.public.Product.where((p) => p.status.eq('ACTIVE'))
            .where((p) => p.categoryId.in(categoryIds))
            .include('variants')
            .include('collections')
            .all();
    return { categories, candidates };
  }

  async findCollectionId(slug: string): Promise<string | null> {
    const collection = await this.db.orm.public.Collection.where((c) => c.slug.eq(slug))
      .where((c) => c.isActive.eq(true))
      .first();
    return collection?.id ?? null;
  }

  async findByIds(ids: string[]) {
    if (ids.length === 0) return [];
    const rows = await this.db.orm.public.Product.where((p) => p.id.in(ids))
      .where((p) => p.status.eq('ACTIVE'))
      .include('variants')
      .include('images', (images) => images.orderBy((i) => i.sortOrder.asc()))
      .include('collections', (links) => links.include('collection'))
      .all();
    const byId = new Map(rows.map((row) => [row.id, row]));
    return ids.flatMap((id) => byId.get(id) ?? []);
  }

  async findIdBySlug(slug: string) {
    return this.db.orm.public.Product.where((p) => p.slug.eq(slug))
      .where((p) => p.status.eq('ACTIVE'))
      .first();
  }

  async findCardSettings() {
    const settings = await this.db.orm.public.StoreSettings.first();
    return {
      newProductDays: settings?.newProductDays ?? 15,
      lowStockThreshold: settings?.lowStockThreshold ?? 3,
    };
  }
}
