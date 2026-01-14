import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt.guard';
import { PeopleService } from './people.service';
import { UpsertPersonDto } from './dto/upsert-person.dto';

@Controller('people')
@UseGuards(JwtAuthGuard)
export class PeopleController {
  constructor(private readonly service: PeopleService) {}

  @Get()
  list() {
    return this.service.list();
  }

  @Post('upsert')
  upsert(@Body() dto: UpsertPersonDto) {
    return this.service.upsert(dto);
  }
}
