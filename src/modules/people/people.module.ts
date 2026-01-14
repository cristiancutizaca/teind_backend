import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Person } from './person.entity';
import { Org } from '../core/entities/org.entity';
import { PeopleService } from './people.service';
import { PeopleController } from './people.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Person, Org])],
  providers: [PeopleService],
  controllers: [PeopleController],
  exports: [PeopleService, TypeOrmModule],
})
export class PeopleModule {}
