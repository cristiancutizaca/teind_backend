import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, In, Repository } from 'typeorm';
import { CashCategory, CashDayStatus, CashMovementType, DocType, ExtDocType, InventoryMovementType, PaymentMethod, Role, SaleChannel, SaleStatus } from '../../common/enums';
import { limaDateISO } from '../../database/time';
import { Org } from '../core/entities/org.entity';
import { Store } from '../core/entities/store.entity';
import { InventoryLocation } from '../core/entities/inventory-location.entity';
import { Terminal } from '../terminals/terminal.entity';
import { Person } from '../people/person.entity';
import { ProductVariant } from '../products/product-variant.entity';
import { VariantStock } from '../inventory/variant-stock.entity';
import { InventoryMovement } from '../inventory/stock-movement.entity';
import { CashDay } from '../cash/cash-day.entity';
import { CashMovement } from '../cash/cash-movement.entity';
import { CreateSaleDto } from './dto/create-sale.dto';
import { Payment } from './payment.entity';
import { Sale } from './sale.entity';
import { SaleItem } from './sale-item.entity';

@Injectable()
export class SalesService {
  constructor(
    private readonly cfg: ConfigService,
    private readonly ds: DataSource,
    @InjectRepository(Org) private readonly orgRepo: Repository<Org>,
    @InjectRepository(Store) private readonly storeRepo: Repository<Store>,
    @InjectRepository(InventoryLocation) private readonly locRepo: Repository<InventoryLocation>,
    @InjectRepository(Terminal) private readonly terminalRepo: Repository<Terminal>,
    @InjectRepository(Person) private readonly personRepo: Repository<Person>,
    @InjectRepository(ProductVariant) private readonly variantRepo: Repository<ProductVariant>,
    @InjectRepository(VariantStock) private readonly stockRepo: Repository<VariantStock>,
    @InjectRepository(InventoryMovement) private readonly moveRepo: Repository<InventoryMovement>,
    @InjectRepository(CashDay) private readonly cashDayRepo: Repository<CashDay>,
    @InjectRepository(CashMovement) private readonly cashMoveRepo: Repository<CashMovement>,
    @InjectRepository(Sale) private readonly saleRepo: Repository<Sale>,
    @InjectRepository(SaleItem) private readonly itemRepo: Repository<SaleItem>,
    @InjectRepository(Payment) private readonly payRepo: Repository<Payment>,
  ) {}

  private async getDefaultOrgId(): Promise<string> {
    const d = this.cfg.get<any>('defaults');
    const org = await this.orgRepo.findOneOrFail({ where: { code: d.orgCode } });
    return org.org_id;
  }

  private async getStoreFrontLocation(org_id: string, store_id: string): Promise<InventoryLocation> {
    const d = this.cfg.get<any>('defaults');
    // Preferimos la ubicación configurada para el mostrador de la tienda central.
    const loc = await this.locRepo.findOne({ where: { org_id, code: d.storeFrontCode } as any });
    if (loc) return loc;

    // Fallback: primer location activa del store.
    const anyLoc = await this.locRepo.findOne({ where: { org_id, store_id, is_active: true } as any });
    if (!anyLoc) throw new NotFoundException('No hay ubicación de inventario para registrar salida de venta');
    return anyLoc;
  }

  private async nextDocNumber(trx: DataSource, doc_type: DocType): Promise<string> {
    // Esquema v3 crea sequences: doc_ticket_seq, doc_boleta_seq, doc_factura_seq
    const seq = doc_type === DocType.TICKET ? 'doc_ticket_seq' : doc_type === DocType.BOLETA ? 'doc_boleta_seq' : 'doc_factura_seq';
    const rows = await trx.query(`SELECT nextval('${seq}')::bigint AS n`);
    return String(rows?.[0]?.n ?? null);
  }

  async listByDate(day?: string) {
    return this.listByDay(day);
  }

  async listByDay(day?: string) {
    const org_id = await this.getDefaultOrgId();
    const d = day ?? limaDateISO();
    return this.saleRepo
      .createQueryBuilder('s')
      .where('s.org_id = :org_id', { org_id })
      .andWhere("DATE(s.sold_at AT TIME ZONE 'America/Lima') = :d", { d })
      .orderBy('s.sold_at', 'DESC')
      .getMany();
  }

  async get(sale_id: string) {
    const org_id = await this.getDefaultOrgId();
    const sale = await this.saleRepo.findOne({ where: { org_id, sale_id } as any });
    if (!sale) throw new NotFoundException('Venta no encontrada');
    const items = await this.itemRepo.find({ where: { sale_id } as any });
    const payments = await this.payRepo.find({ where: { sale_id } as any });
    return { sale, items, payments };
  }

  /**
   * Crea una venta POS/ONLINE.
   * - Stock negativo NO permitido (salvo override en DTO futuro)
   * - No se permite pago mixto (1 payment)
   * - Caja del día se crea automático por fecha contable (Lima)
   * - Si la caja del día está cerrada: solo ADMIN/SUPER_ADMIN puede vender
   */
  async create(dto: CreateSaleDto, user: { user_id: string; role: Role }) {
    const org_id = await this.getDefaultOrgId();

    return this.ds.transaction(async (trx) => {
      const terminalRepo = trx.getRepository(Terminal);
      const saleRepo = trx.getRepository(Sale);
      const itemRepo = trx.getRepository(SaleItem);
      const payRepo = trx.getRepository(Payment);
      const variantRepo = trx.getRepository(ProductVariant);
      const stockRepo = trx.getRepository(VariantStock);
      const movRepo = trx.getRepository(InventoryMovement);
      const cashDayRepo = trx.getRepository(CashDay);
      const cashMoveRepo = trx.getRepository(CashMovement);
      const personRepo = trx.getRepository(Person);
      const storeRepo = trx.getRepository(Store);
      const locRepo = trx.getRepository(InventoryLocation);

      const terminal = await terminalRepo.findOne({ where: { org_id, terminal_id: dto.terminal_id } as any });
      if (!terminal || !terminal.is_active) throw new BadRequestException('Terminal inválido');

      const store = await storeRepo.findOne({ where: { org_id, store_id: terminal.store_id } as any });
      if (!store || !store.is_active) throw new BadRequestException('Sucursal inactiva');

      const business_day = limaDateISO();

      // Caja diaria por terminal + fecha
      let cashDay = await cashDayRepo.findOne({ where: { org_id, day: business_day, terminal_id: terminal.terminal_id } as any });
      if (!cashDay) {
        cashDay = await cashDayRepo.save(
          cashDayRepo.create({ org_id, store_id: terminal.store_id, day: business_day, terminal_id: terminal.terminal_id, status: CashDayStatus.OPEN, opened_by: user.user_id }),
        );
      }

      if (cashDay.status === CashDayStatus.CLOSED && ![Role.SUPER_ADMIN, Role.ADMIN].includes(user.role)) {
        throw new ForbiddenException('Caja del día cerrada. Pide a admin/super que la reabra.');
      }

      // Validación pago mixto ya está en DTO, pero reforzamos.
      if (!dto.payments?.length || dto.payments.length !== 1) throw new BadRequestException('Solo se permite 1 método de pago por venta');

      const payment = dto.payments[0];
      const method = payment.method as PaymentMethod;

      // Ubicación de salida de stock: mostrador de esa sucursal (por ahora central)
      // Nota: dejamos listo para multi-sucursal porque el store_id viene del terminal.
      const frontLoc = await (async () => {
        const d = this.cfg.get<any>('defaults');
        const loc = await locRepo.findOne({ where: { org_id, code: d.storeFrontCode } as any });
        if (loc) return loc;
        const anyLoc = await locRepo.findOne({ where: { org_id, store_id: store.store_id, is_active: true } as any });
        if (!anyLoc) throw new NotFoundException('No hay ubicación de inventario');
        return anyLoc;
      })();

      const variantIds = dto.items.map((i) => i.variant_id);
      const variants = await variantRepo.find({ where: { org_id, variant_id: In(variantIds) } as any });
      if (variants.length !== variantIds.length) throw new BadRequestException('Una o más variantes no existen');

      const byId = new Map<string, ProductVariant>();
      for (const v of variants) byId.set(v.variant_id, v);

      // Cargar stocks para esas variantes en la ubicación
      const stocks = await stockRepo.find({ where: { location_id: frontLoc.location_id, variant_id: In(variantIds) } as any });
      const stockByVariant = new Map<string, VariantStock>();
      for (const s of stocks) stockByVariant.set(s.variant_id, s);

      let subtotal = 0;
      const preparedItems: Array<{ v: ProductVariant; qty: number; unit_price: number; line_total: number }> = [];

      for (const it of dto.items) {
        const v = byId.get(it.variant_id);
        if (!v) throw new BadRequestException('Variante inválida');
        if (!v.is_active) throw new BadRequestException(`Variante inactiva: ${v.sku}`);

        const unit = Number(v.price);
        const line = unit * it.qty;
        subtotal += line;

        const st = stockByVariant.get(it.variant_id) ?? stockRepo.create({ variant_id: it.variant_id, location_id: frontLoc.location_id, qty: 0 } as any);
        const next = Number(st.qty) - it.qty;
        if (next < 0) {
          // Tu regla: NO stock negativo, salvo override futuro.
          throw new BadRequestException(`Stock insuficiente para ${v.sku} (${v.variant_name})`);
        }

        preparedItems.push({ v, qty: it.qty, unit_price: unit, line_total: line });
      }

      const total = subtotal; // por ahora sin IGV calculado
      if (Math.abs(Number(payment.amount) - total) > 0.01) throw new BadRequestException('Monto de pago no cuadra con total');

      const customer = dto.customer_person_id
        ? await personRepo.findOne({ where: { org_id, person_id: dto.customer_person_id } as any })
        : null;

      const sale = saleRepo.create({
        org_id,
        store_id: store.store_id,
        terminal_id: terminal.terminal_id,
        sold_at: new Date(),
        channel: dto.channel,
        status: SaleStatus.COMPLETED,
        doc_type: dto.doc_type,
        doc_number: null,
        customer_person_id: customer?.person_id ?? null,
        subtotal: subtotal.toFixed(2),
        tax: (0).toFixed(2),
        total: total.toFixed(2),
        notes: dto.notes ?? null,
        allow_negative_override: false,
        override_reason: null,
        created_by: user.user_id,
      });

      sale.doc_number = await this.nextDocNumber(trx as any, sale.doc_type);
      const saved = await saleRepo.save(sale);

      // Insert items + decrease stocks + movements
      for (const it of preparedItems) {
        await itemRepo.save(
          itemRepo.create({
            sale_id: saved.sale_id,
            variant_id: it.v.variant_id,
            sku_snapshot: it.v.sku,
            name_snapshot: it.v.variant_name,
            qty: it.qty,
            unit_price_list: it.unit_price.toFixed(2),
            unit_price_sold: it.unit_price.toFixed(2),
            discount_amount: (0).toFixed(2),
            line_total: it.line_total.toFixed(2),
          }),
        );

        // stock row
        let st = stockByVariant.get(it.v.variant_id);
        if (!st) st = stockRepo.create({ variant_id: it.v.variant_id, location_id: frontLoc.location_id, qty: 0 } as any);
        st.qty = Number(st.qty) - it.qty;
        const savedStock = await stockRepo.save(st as any);
        stockByVariant.set(it.v.variant_id, savedStock);

        await movRepo.save(
          movRepo.create({
            org_id,
            variant_id: it.v.variant_id,
            location_id: frontLoc.location_id,
            move_type: InventoryMovementType.OUT,
            qty: it.qty,
            reason: 'VENTA',
            ref_sale_id: saved.sale_id,
            created_by: user.user_id,
          }),
        );
      }

      // Payment
      await payRepo.save(
        payRepo.create({
          sale_id: saved.sale_id,
          method,
          amount: Number(payment.amount).toFixed(2),
          reference: payment.reference ?? null,
        } as any),
      );

      // Cash movement
      await cashMoveRepo.save(
        cashMoveRepo.create({
          org_id,
          store_id: store.store_id,
          cash_day_id: cashDay.cash_day_id,
          move_type: CashMovementType.IN,
          category: CashCategory.VENTAS,
          amount: Number(payment.amount).toFixed(2),
          payment_method: method,
          sale_id: saved.sale_id,
          person_id: customer?.person_id ?? null,
          doc_type: ExtDocType.NONE,
          doc_number: null,
          notes: 'VENTA',
          created_by: user.user_id,
          is_post_close_adjustment: false,
          is_voided: false,
        } as any),
      );

      return this.get(saved.sale_id);
    });
  }
}
