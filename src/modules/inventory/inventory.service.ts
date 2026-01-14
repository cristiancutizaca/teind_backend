import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { InventoryMovementType, Role } from '../../common/enums';
import { Org } from '../core/entities/org.entity';
import { InventoryLocation } from '../core/entities/inventory-location.entity';
import { ProductVariant } from '../products/product-variant.entity';
import { VariantStock } from './variant-stock.entity';
import { InventoryMovement } from './stock-movement.entity';

@Injectable()
export class InventoryService {
  constructor(
    private readonly cfg: ConfigService,
    private readonly ds: DataSource,
    @InjectRepository(Org) private readonly orgRepo: Repository<Org>,
    @InjectRepository(ProductVariant) private readonly variants: Repository<ProductVariant>,
    @InjectRepository(VariantStock) private readonly stocks: Repository<VariantStock>,
    @InjectRepository(InventoryMovement) private readonly movements: Repository<InventoryMovement>,
    @InjectRepository(InventoryLocation) private readonly locations: Repository<InventoryLocation>,
  ) {}

  private async getDefaultOrgId(): Promise<string> {
    const d = this.cfg.get<any>('defaults');
    const org = await this.orgRepo.findOneOrFail({ where: { code: d.orgCode } });
    return org.org_id;
  }

  async listMovements(limit = 200) {
    const org_id = await this.getDefaultOrgId();
    return this.movements.find({ where: { org_id } as any, take: limit, order: { created_at: 'DESC' } });
  }

  /**
   * Ajusta stock de una variante en una ubicación.
   * Stock negativo NO permitido salvo override (ADMIN/SUPER_ADMIN).
   */
  async adjustVariant(
    variant_id: string,
    location_id: string,
    delta: number,
    reason: string,
    created_by: { user_id: string; role: Role } | null,
    allowNegativeOverride = false,
  ) {
    if (!delta || delta === 0) throw new BadRequestException('Delta inválido');

    const org_id = await this.getDefaultOrgId();

    const v = await this.variants.findOne({ where: { org_id, variant_id } as any });
    if (!v) throw new NotFoundException('Variante no encontrada');

    const loc = await this.locations.findOne({ where: { org_id, location_id } as any });
    if (!loc) throw new NotFoundException('Ubicación no encontrada');

    const isPrivileged = created_by?.role === Role.SUPER_ADMIN || created_by?.role === Role.ADMIN;
    const canGoNegative = allowNegativeOverride && isPrivileged;

    return this.ds.transaction(async (trx) => {
      const sRepo = trx.getRepository(VariantStock);
      const mRepo = trx.getRepository(InventoryMovement);

      let stock = await sRepo.findOne({ where: { variant_id, location_id } as any });
      if (!stock) {
        stock = await sRepo.save(sRepo.create({ variant_id, location_id, qty: 0 }));
      }

      const next = stock.qty + delta;
      if (next < 0 && !canGoNegative) {
        throw new BadRequestException('Stock no puede ser negativo');
      }

      stock.qty = next;
      await sRepo.save(stock);

      const move_type = delta > 0 ? InventoryMovementType.IN : InventoryMovementType.OUT;
      await mRepo.save(
        mRepo.create({
          org_id,
          variant_id,
          location_id,
          move_type,
          qty: Math.abs(delta),
          reason,
          ref_sale_id: null,
          created_by: created_by?.user_id ?? null,
        }),
      );

      return { variant: v, stock, location: loc };
    });
  }
}
