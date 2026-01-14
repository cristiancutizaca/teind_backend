import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SeedService } from './seed.service';
import { Org } from '../core/entities/org.entity';
import { Store } from '../core/entities/store.entity';
import { InventoryLocation } from '../core/entities/inventory-location.entity';
import { Terminal } from '../terminals/terminal.entity';
import { User } from '../users/user.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Org, Store, InventoryLocation, Terminal, User])],
  providers: [SeedService],
})
export class SeedModule {}
