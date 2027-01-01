import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import type {
  AnnouncementInfo,
  BannerInfo,
  CategorySummary,
  CollectionSummary,
  SizeGuideInfo,
  StoreInfo,
} from '../shared/index.js';
import { z } from 'zod';
import { toMediaUrl } from '../common/mediaUrl.js';
import type { Database } from '../database/client.js';
import { DATABASE } from '../database/database.module.js';
import { isVisible } from './visibility.js';

const sizeGuideContent = z.object({
  columns: z.array(z.string()),
  rows: z.array(z.array(z.string())),
});

interface CollectionRow {
  name: string;
  slug: string;
  description: string | null;
  backgroundKey: string | null;
}

function toCollection(row: CollectionRow): CollectionSummary {
  const { name, slug, description, backgroundKey } = row;
  const backgroundUrl = backgroundKey ? toMediaUrl(backgroundKey) : null;
  return { name, slug, description, backgroundUrl };
}

@Injectable()
export class ContentService {
  constructor(@Inject(DATABASE) private readonly db: Database) {}

  async categories(): Promise<CategorySummary[]> {
    const rows = await this.db.orm.public.Category.where((c) => c.isActive.eq(true))
      .orderBy((c) => c.sortOrder.asc())
      .all();
    return rows.map(({ name, slug }) => ({ name, slug }));
  }

  async collections(): Promise<CollectionSummary[]> {
    const rows = await this.db.orm.public.Collection.where((c) => c.isActive.eq(true))
      .orderBy((c) => c.sortOrder.asc())
      .all();
    return rows.map(toCollection);
  }

  async collection(slug: string): Promise<CollectionSummary> {
    const row = await this.db.orm.public.Collection.where((c) => c.slug.eq(slug))
      .where((c) => c.isActive.eq(true))
      .first();
    if (!row) throw new NotFoundException('Coleção não encontrada');
    return toCollection(row);
  }

  async banners(): Promise<BannerInfo[]> {
    const rows = await this.db.orm.public.Banner.orderBy((b) => b.sortOrder.asc()).all();
    const now = new Date();
    return rows
      .filter((row) => isVisible(row, now))
      .map(({ id, title, imageKey, linkUrl }) => ({
        id,
        title,
        imageUrl: toMediaUrl(imageKey),
        linkUrl,
      }));
  }

  async announcements(): Promise<AnnouncementInfo[]> {
    const rows = await this.db.orm.public.Announcement.orderBy((a) =>
      a.sortOrder.asc(),
    ).all();
    const now = new Date();
    return rows
      .filter((row) => isVisible(row, now))
      .map(({ id, message }) => ({ id, message }));
  }

  async storeInfo(): Promise<StoreInfo> {
    const row = await this.db.orm.public.StoreSettings.first();
    if (!row) throw new NotFoundException('Loja ainda não configurada');
    return {
      storeName: row.storeName,
      whatsappNumber: row.whatsappNumber,
      openingHours: row.openingHours,
      address: row.address,
      instagramHandle: row.instagramHandle,
      exchangePolicy: row.exchangePolicy,
    };
  }

  async sizeGuide(categorySlug: string): Promise<SizeGuideInfo> {
    const category = await this.db.orm.public.Category.where((c) =>
      c.slug.eq(categorySlug),
    )
      .where((c) => c.isActive.eq(true))
      .include('sizeGuide')
      .first();
    const guide = category?.sizeGuide;
    const content = sizeGuideContent.safeParse(guide?.content);
    if (!guide || !content.success) {
      throw new NotFoundException('Tabela de medidas não encontrada');
    }
    return { name: guide.name, ...content.data };
  }
}
