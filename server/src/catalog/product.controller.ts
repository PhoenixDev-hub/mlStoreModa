import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import type {
  Paginated,
  ProductCard,
  ProductDetail,
  ProductFacets,
} from '../shared/index.js';
import { SlugParams } from '../common/slug.dto.js';
import { ListProductsDto } from './listProducts.dto.js';
import { ProductsService } from './product.service.js';

@ApiTags('products')
@Controller('products')
export class ProductsController {
  constructor(private readonly products: ProductsService) {}

  @Get()
  list(@Query() query: ListProductsDto): Promise<Paginated<ProductCard>> {
    return this.products.list(query);
  }

  @Get('filters')
  filters(): Promise<ProductFacets> {
    return this.products.facets();
  }

  @Get(':slug')
  detail(@Param() { slug }: SlugParams): Promise<ProductDetail> {
    return this.products.detail(slug);
  }

  @Get(':slug/related')
  related(@Param() { slug }: SlugParams): Promise<ProductCard[]> {
    return this.products.related(slug);
  }
}
