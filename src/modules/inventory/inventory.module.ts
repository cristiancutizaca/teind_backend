import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { InventoryService } from './inventory.service';
import { InventoryController } from './inventory.controller';
import { Org } from '../core/entities/org.entity';
import { InventoryLocation } from '../core/entities/inventory-location.entity';
import { ProductVariant } from '../products/product-variant.entity';
import { VariantStock } from './variant-stock.entity';
import { InventoryMovement } from './stock-movement.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Org, InventoryLocation, ProductVariant, VariantStock, InventoryMovement])],
  providers: [InventoryService],
  controllers: [InventoryController],
  exports: [InventoryService, TypeOrmModule],
})
export class InventoryModule {}
