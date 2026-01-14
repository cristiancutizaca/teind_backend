import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Sale } from './sale.entity';
import { SaleItem } from './sale-item.entity';
import { Payment } from './payment.entity';
import { SalesService } from './sales.service';
import { SalesController } from './sales.controller';
import { ProductVariant } from '../products/product-variant.entity';
import { VariantStock } from '../inventory/variant-stock.entity';
import { InventoryMovement } from '../inventory/stock-movement.entity';
import { InventoryLocation } from '../core/entities/inventory-location.entity';
import { Terminal } from '../terminals/terminal.entity';
import { CashDay } from '../cash/cash-day.entity';
import { CashMovement } from '../cash/cash-movement.entity';
import { Store } from '../core/entities/store.entity';
import { Person } from '../people/person.entity';
import { Org } from '../core/entities/org.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Sale,
      SaleItem,
      Payment,
      ProductVariant,
      VariantStock,
      InventoryMovement,
      InventoryLocation,
      Terminal,
      Store,
      Person,
      Org,
      CashDay,
      CashMovement,
    ]),
  ],
  providers: [SalesService],
  controllers: [SalesController],
})
export class SalesModule {}
