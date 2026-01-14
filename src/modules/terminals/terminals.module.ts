import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Terminal } from './terminal.entity';
import { Org } from '../core/entities/org.entity';
import { Store } from '../core/entities/store.entity';
import { TerminalsService } from './terminals.service';
import { TerminalsController } from './terminals.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Terminal, Org, Store])],
  providers: [TerminalsService],
  controllers: [TerminalsController],
  exports: [TerminalsService, TypeOrmModule],
})
export class TerminalsModule {}
