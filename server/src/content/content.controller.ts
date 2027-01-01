import { Controller, Get, Param } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import type {
  AnnouncementInfo,
  BannerInfo,
  CategorySummary,
  CollectionSummary,
  SizeGuideInfo,
  StoreInfo,
} from '../shared/index.js';
import { SlugParams } from '../common/slug.dto.js';
import { ContentService } from './content.service.js';

@ApiTags('content')
@Controller()
export class ContentController {
  constructor(private readonly content: ContentService) {}

  @Get('categories')
  categories(): Promise<CategorySummary[]> {
    return this.content.categories();
  }

  @Get('categories/:slug/size-guide')
  sizeGuide(@Param() { slug }: SlugParams): Promise<SizeGuideInfo> {
    return this.content.sizeGuide(slug);
  }

  @Get('collections')
  collections(): Promise<CollectionSummary[]> {
    return this.content.collections();
  }

  @Get('collections/:slug')
  collection(@Param() { slug }: SlugParams): Promise<CollectionSummary> {
    return this.content.collection(slug);
  }

  @Get('banners')
  banners(): Promise<BannerInfo[]> {
    return this.content.banners();
  }

  @Get('announcements')
  announcements(): Promise<AnnouncementInfo[]> {
    return this.content.announcements();
  }

  @Get('store-settings')
  storeInfo(): Promise<StoreInfo> {
    return this.content.storeInfo();
  }
}
