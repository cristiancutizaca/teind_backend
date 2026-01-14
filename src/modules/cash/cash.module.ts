import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CashDay } from './cash-day.entity';
import { CashMovement } from './cash-movement.entity';
import { CashClosure } from './cash-closure.entity';
import { CashService } from './cash.service';
import { Terminal } from '../terminals/terminal.entity';
import { Store } from '../core/entities/store.entity';
import { Person } from '../people/person.entity';
import { CashController } from './cash.controller';
import { Org } from '../core/entities/org.entity';

@Module({
  imports: [TypeOrmModule.forFeature([CashDay, CashMovement, CashClosure, Terminal, Store, Person, Org])],
  providers: [CashService],
  controllers: [CashController],
  exports: [CashService, TypeOrmModule],
})
export class CashModule {}
