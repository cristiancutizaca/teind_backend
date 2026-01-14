import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt.guard';
import { RolesGuard } from '../../common/roles.guard';
import { Roles } from '../../common/roles.decorator';
import { Role } from '../../common/enums';
import { CurrentUser } from '../../common/current-user.decorator';
import { InventoryService } from './inventory.service';
import { AdjustStockDto } from './dto/adjust-stock.dto';

@Controller('inventory')
@UseGuards(JwtAuthGuard, RolesGuard)
export class InventoryController {
  constructor(private readonly service: InventoryService) {}

  @Get('movements')
  @Roles(Role.SUPER_ADMIN, Role.ADMIN)
  list() {
    return this.service.listMovements(200);
  }

  @Post('variants/:variant_id/adjust')
  @Roles(Role.SUPER_ADMIN, Role.ADMIN)
  adjustVariant(@Param('variant_id') variant_id: string, @Body() dto: AdjustStockDto, @CurrentUser() user: any) {
    return this.service.adjustVariant(
      variant_id,
      dto.location_id,
      dto.delta,
      dto.notes ?? 'Ajuste manual',
      { user_id: user.user_id, role: user.role },
      dto.allow_negative_override ?? false,
    );
  }
}
