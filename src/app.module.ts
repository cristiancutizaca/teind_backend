import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import configuration from './config/configuration';
import { DatabaseModule } from './database/typeorm.module';

import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { TerminalsModule } from './modules/terminals/terminals.module';
import { ProductsModule } from './modules/products/products.module';
import { InventoryModule } from './modules/inventory/inventory.module';
import { PeopleModule } from './modules/people/people.module';
import { CashModule } from './modules/cash/cash.module';
import { SalesModule } from './modules/sales/sales.module';
import { SeedModule } from './modules/seed/seed.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, load: [configuration] }),
    DatabaseModule,

    // Bootstrap ORG / CENTRAL store / locations / terminal / super admin
    // (lo hace SeedModule onModuleInit)

    AuthModule,
    UsersModule,
    TerminalsModule,
    ProductsModule,
    InventoryModule,
    PeopleModule,
    CashModule,
    SalesModule,
    SeedModule,
  ],
})
export class AppModule {}
