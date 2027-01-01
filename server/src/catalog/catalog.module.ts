import { Module } from '@nestjs/common';
import { ProductsController } from './product.controller.js';
import { ProductsRepository } from './products.repository.js';
import { ProductsService } from './product.service.js';

@Module({
  controllers: [ProductsController],
  providers: [ProductsService, ProductsRepository],
})
export class CatalogModule {}
