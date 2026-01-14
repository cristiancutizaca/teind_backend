import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { CashCategory, CashDayStatus, CashMovementType, ExtDocType, PaymentMethod, Role } from '../../common/enums';
import { Org } from '../core/entities/org.entity';
import { Store } from '../core/entities/store.entity';
import { Terminal } from '../terminals/terminal.entity';
import { CashDay } from './cash-day.entity';
import { CashMovement } from './cash-movement.entity';
import { CashClosure } from './cash-closure.entity';
import { CreateCashMovementDto } from './dto/create-cash-movement.dto';
import { CloseCashDayDto } from './dto/close-cash-day.dto';
import { ReopenCashDayDto } from './dto/reopen-cash-day.dto';

@Injectable()
export class CashService {
  constructor(
    private readonly cfg: ConfigService,
    private readonly ds: DataSource,
    @InjectRepository(Org) private readonly orgRepo: Repository<Org>,
    @InjectRepository(Store) private readonly storeRepo: Repository<Store>,
    @InjectRepository(Terminal) private readonly terminalRepo: Repository<Terminal>,
    @InjectRepository(CashDay) private readonly cashDayRepo: Repository<CashDay>,
    @InjectRepository(CashMovement) private readonly moveRepo: Repository<CashMovement>,
    @InjectRepository(CashClosure) private readonly closureRepo: Repository<CashClosure>,
  ) {}

  private async getDefaultOrgId(): Promise<string> {
    const d = this.cfg.get<any>('defaults');
    const org = await this.orgRepo.findOneOrFail({ where: { code: d.orgCode } });
    return org.org_id;
  }

  private normalizePaymentMethod(input?: string | null): PaymentMethod {
    const v = (input ?? 'CASH').toUpperCase();
    if (v in PaymentMethod) return PaymentMethod[v as keyof typeof PaymentMethod];
    return PaymentMethod.CASH;
  }

  private normalizeExtDocType(input?: string | null): ExtDocType {
    const v = (input ?? 'NONE').toUpperCase();
    if (v in ExtDocType) return ExtDocType[v as keyof typeof ExtDocType];
    return ExtDocType.NONE;
  }

  private normalizeCategory(input: string): CashCategory {
    const v = (input ?? 'VENTAS').toUpperCase();
    if (v in CashCategory) return CashCategory[v as keyof typeof CashCategory];
    // Si el front manda un nombre libre, lo dejamos como OTHER (igual puedes ampliar el enum)
    return CashCategory.GASTO_OTROS;
  }

  async getOrCreateCashDay(day: string, terminal_id: string, opened_by?: string | null) {
    const org_id = await this.getDefaultOrgId();
    const terminal = await this.terminalRepo.findOne({ where: { org_id, terminal_id } as any });
    if (!terminal) throw new NotFoundException('Terminal no encontrada');

    let cd = await this.cashDayRepo.findOne({ where: { org_id, day, terminal_id } as any });
    if (!cd) {
      cd = await this.cashDayRepo.save(
        this.cashDayRepo.create({
          org_id,
          store_id: terminal.store_id,
          day,
          terminal_id,
          status: CashDayStatus.OPEN,
          opened_by: opened_by ?? null,
        }),
      );
    }

    return cd;
  }

  async listDays(from?: string, to?: string, terminal_id?: string) {
    const org_id = await this.getDefaultOrgId();
    const qb = this.cashDayRepo.createQueryBuilder('cd').where('cd.org_id = :org_id', { org_id });
    if (terminal_id) qb.andWhere('cd.terminal_id = :terminal_id', { terminal_id });
    if (from) qb.andWhere('cd.day >= :from', { from });
    if (to) qb.andWhere('cd.day <= :to', { to });
    qb.orderBy('cd.day', 'DESC');
    return qb.getMany();
  }

  async listMovements(cash_day_id: string) {
    const org_id = await this.getDefaultOrgId();
    const cd = await this.cashDayRepo.findOne({ where: { org_id, cash_day_id } as any });
    if (!cd) throw new NotFoundException('Caja diaria no encontrada');

    return this.moveRepo.find({ where: { org_id, cash_day_id } as any, order: { created_at: 'ASC' } });
  }

  async createMovement(dto: CreateCashMovementDto, actor: { user_id: string; role: Role }) {
    const org_id = await this.getDefaultOrgId();
    const cashDay = await this.getOrCreateCashDay(dto.day, dto.terminal_id, actor.user_id);

    const category = this.normalizeCategory(dto.category);
    const payment_method = this.normalizePaymentMethod(dto.payment_method);
    const doc_type = this.normalizeExtDocType(dto.doc_type);

    // Si la caja está cerrada, se permite registrar contablemente días después,
    // PERO solo para roles con privilegio (encargados/admin/super).
    const isClosed = cashDay.status === CashDayStatus.CLOSED;
    const isPrivileged = actor.role === Role.SUPER_ADMIN || actor.role === Role.ADMIN;
    if (isClosed && !isPrivileged) {
      throw new ForbiddenException('Caja cerrada: solo ADMIN/SUPER_ADMIN puede registrar ajustes post-cierre');
    }

    const is_post_close_adjustment = isClosed;

    const values: Partial<CashMovement> = {
      cash_day_id: cashDay.cash_day_id,
      org_id,
      store_id: cashDay.store_id,
      move_type: dto.move_type === 'IN' ? CashMovementType.IN : CashMovementType.OUT,
      category,
      amount: Number(dto.amount).toFixed(2),
      payment_method,
      sale_id: dto.sale_id ?? null,
      person_id: dto.person_id ?? null,
      doc_type,
      doc_number: dto.doc_number ?? null,
      notes: dto.notes ?? null,
      created_by: actor.user_id,
      is_post_close_adjustment,
      is_voided: false,
    };

    // Insert con created_at override si viene.
    if (dto.created_at) {
      await this.ds
        .createQueryBuilder()
        .insert()
        .into(CashMovement)
        .values({ ...values, created_at: new Date(dto.created_at) } as any)
        .execute();
      // Devolvemos la lista actualizada.
      return this.listMovements(cashDay.cash_day_id);
    }

    await this.moveRepo.save(this.moveRepo.create(values as any));
    return this.listMovements(cashDay.cash_day_id);
  }

  private async computeExpected(cash_day_id: string) {
    const org_id = await this.getDefaultOrgId();
    const moves = await this.moveRepo.find({ where: { org_id, cash_day_id } as any });
    const valid = moves.filter((m) => !m.is_voided);

    let cash = 0;
    let digital = 0;

    for (const m of valid) {
      const amt = Number(m.amount);
      const isCash = m.payment_method === PaymentMethod.CASH;
      const bucket = isCash ? 'cash' : 'digital';
      const signed = m.move_type === CashMovementType.IN ? amt : -amt;
      if (bucket === 'cash') cash += signed;
      else digital += signed;
    }

    return {
      expected_cash: cash.toFixed(2),
      expected_digital: digital.toFixed(2),
    };
  }

  async closeCashDay(cash_day_id: string, dto: CloseCashDayDto, actor: { user_id: string; role: Role }) {
    const org_id = await this.getDefaultOrgId();
    const cd = await this.cashDayRepo.findOne({ where: { org_id, cash_day_id } as any });
    if (!cd) throw new NotFoundException('Caja diaria no encontrada');
    if (cd.status === CashDayStatus.CLOSED) throw new BadRequestException('La caja ya está cerrada');

    // Permisos: por ahora ADMIN/SUPER_ADMIN y CASHIER (si luego habilitas).
    if (![Role.SUPER_ADMIN, Role.ADMIN, Role.CASHIER].includes(actor.role)) {
      throw new ForbiddenException('No tienes permisos para cerrar caja');
    }

    return this.ds.transaction(async (trx) => {
      const cdRepo = trx.getRepository(CashDay);
      const clRepo = trx.getRepository(CashClosure);

      const expected = await this.computeExpected(cash_day_id);

      const counted_cash = Number(dto.counted_cash).toFixed(2);
      const counted_digital = Number(dto.counted_digital).toFixed(2);

      const diff_cash = (Number(counted_cash) - Number(expected.expected_cash)).toFixed(2);
      const diff_digital = (Number(counted_digital) - Number(expected.expected_digital)).toFixed(2);

      await clRepo.save(
        clRepo.create({
          cash_day_id,
          expected_cash: expected.expected_cash,
          expected_digital: expected.expected_digital,
          counted_cash,
          counted_digital,
          diff_cash,
          diff_digital,
          notes: dto.notes ?? null,
          created_by: actor.user_id,
        }),
      );

      cd.status = CashDayStatus.CLOSED;
      cd.closed_at = new Date();
      cd.closed_by = actor.user_id;
      await cdRepo.save(cd);

      return {
        cash_day: cd,
        closure: await clRepo.findOne({ where: { cash_day_id } as any }),
      };
    });
  }

  async reopenCashDay(cash_day_id: string, dto: ReopenCashDayDto, actor: { user_id: string; role: Role }) {
    if (![Role.SUPER_ADMIN, Role.ADMIN].includes(actor.role)) {
      throw new ForbiddenException('Solo ADMIN/SUPER_ADMIN puede reabrir');
    }

    const org_id = await this.getDefaultOrgId();
    const cd = await this.cashDayRepo.findOne({ where: { org_id, cash_day_id } as any });
    if (!cd) throw new NotFoundException('Caja diaria no encontrada');

    cd.status = CashDayStatus.OPEN;
    cd.reopened_at = new Date();
    cd.reopened_by = actor.user_id;
    cd.reopen_reason = dto.reason ?? 'Reapertura';

    await this.cashDayRepo.save(cd);
    return cd;
  }
}
