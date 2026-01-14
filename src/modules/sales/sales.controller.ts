import { Body, Controller, Get, Param, Post, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt.guard';
import { RolesGuard } from '../../common/roles.guard';
import { Roles } from '../../common/roles.decorator';
import { Role } from '../../common/enums';
import { CurrentUser } from '../../common/current-user.decorator';
import { CreateSaleDto } from './dto/create-sale.dto';
import { SalesService } from './sales.service';

@Controller('sales')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.SUPER_ADMIN, Role.ADMIN, Role.CASHIER)
export class SalesController {
  constructor(private readonly service: SalesService) {}

  @Get()
  list(@Query('date') date?: string) {
    return this.service.listByDay(date);
  }

  @Get(':sale_id')
  get(@Param('sale_id') sale_id: string) {
    return this.service.get(sale_id);
  }

  @Post()
  create(@Body() dto: CreateSaleDto, @CurrentUser() user: any) {
    return this.service.create(dto, user);
  }
}
