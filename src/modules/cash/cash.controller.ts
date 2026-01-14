import { BadRequestException, Body, Controller, Get, Param, Post, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt.guard';
import { Roles } from '../../common/roles.decorator';
import { RolesGuard } from '../../common/roles.guard';
import { Role } from '../../common/enums';
import { CurrentUser } from '../../common/current-user.decorator';
import { CashService } from './cash.service';
import { CreateCashMovementDto } from './dto/create-cash-movement.dto';
import { CloseCashDayDto } from './dto/close-cash-day.dto';
import { ReopenCashDayDto } from './dto/reopen-cash-day.dto';
import { limaDateISO } from '../../database/time';

@Controller('cash')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.SUPER_ADMIN, Role.ADMIN, Role.CASHIER)
export class CashController {
  constructor(private readonly service: CashService) {}

  /** Lista cajas diarias (opcional: rango + terminal) */
  @Get('days')
  listDays(
    @Query('from') from?: string,
    @Query('to') to?: string,
    @Query('terminal_id') terminal_id?: string,
  ) {
    return this.service.listDays(from, to, terminal_id);
  }

  /** Obtiene o crea la caja diaria de una fecha (por defecto: hoy Lima) */
  @Get('day')
  getOrCreate(
    @Query('day') day?: string,
    @Query('terminal_id') terminal_id?: string,
    @CurrentUser() user?: any,
  ) {
    if (!terminal_id) throw new BadRequestException('terminal_id requerido');
    return this.service.getOrCreateCashDay(day ?? limaDateISO(), terminal_id, user?.user_id ?? null);
  }

  @Get('day/:cash_day_id/movements')
  listMovements(@Param('cash_day_id') cash_day_id: string) {
    return this.service.listMovements(cash_day_id);
  }

  /** Registra un movimiento (IN/OUT) en una fecha contable específica */
  @Post('movements')
  createMovement(@Body() dto: CreateCashMovementDto, @CurrentUser() user: any) {
    return this.service.createMovement(dto, { user_id: user.user_id, role: user.role });
  }

  @Post('day/:cash_day_id/close')
  close(@Param('cash_day_id') cash_day_id: string, @Body() dto: CloseCashDayDto, @CurrentUser() user: any) {
    return this.service.closeCashDay(cash_day_id, dto, { user_id: user.user_id, role: user.role });
  }

  @Post('day/:cash_day_id/reopen')
  reopen(@Param('cash_day_id') cash_day_id: string, @Body() dto: ReopenCashDayDto, @CurrentUser() user: any) {
    return this.service.reopenCashDay(cash_day_id, dto, { user_id: user.user_id, role: user.role });
  }
}
