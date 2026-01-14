import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { Org } from '../core/entities/org.entity';
import { Product } from './product.entity';
import { ProductVariant } from './product-variant.entity';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { CreateVariantDto } from './dto/create-variant.dto';
import { UpdateVariantDto } from './dto/update-variant.dto';

@Injectable()
export class ProductsService {
  constructor(
    private readonly cfg: ConfigService,
    private readonly ds: DataSource,
    @InjectRepository(Org) private readonly orgRepo: Repository<Org>,
    @InjectRepository(Product) private readonly productRepo: Repository<Product>,
    @InjectRepository(ProductVariant) private readonly variantRepo: Repository<ProductVariant>,
  ) {}

  private async getDefaultOrgId(): Promise<string> {
    const d = this.cfg.get<any>('defaults');
    const org = await this.orgRepo.findOneOrFail({ where: { code: d.orgCode } });
    return org.org_id;
  }

  async list() {
    const org_id = await this.getDefaultOrgId();
    const products = await this.productRepo.find({ where: { org_id } as any, order: { created_at: 'DESC' } });
    const ids = products.map((p) => p.product_id);

    const variants = ids.length
      ? await this.variantRepo
          .createQueryBuilder('v')
          .where('v.org_id = :org_id', { org_id })
          .andWhere('v.product_id = ANY(:ids)', { ids })
          .orderBy('v.created_at', 'DESC')
          .getMany()
      : [];

    const byProduct: Record<string, ProductVariant[]> = {};
    for (const v of variants) (byProduct[v.product_id] ??= []).push(v);

    return products.map((p) => ({ ...p, variants: byProduct[p.product_id] ?? [] }));
  }

  async get(product_id: string) {
    const org_id = await this.getDefaultOrgId();
    const p = await this.productRepo.findOne({ where: { org_id, product_id } as any });
    if (!p) throw new NotFoundException('Producto no encontrado');
    const variants = await this.variantRepo.find({ where: { org_id, product_id } as any, order: { created_at: 'DESC' } });
    return { ...p, variants };
  }

  async create(dto: CreateProductDto) {
    const org_id = await this.getDefaultOrgId();

    return this.ds.transaction(async (trx) => {
      const pRepo = trx.getRepository(Product);
      const vRepo = trx.getRepository(ProductVariant);

      const p = await pRepo.save(
        pRepo.create({
          org_id,
          name: dto.name,
          description: dto.description ?? null,
          is_active: true,
        }),
      );

      const sku = (dto.sku ?? `SKU-${p.product_id}`).trim();
      if (!sku) throw new BadRequestException('SKU inválido');

      const v = await vRepo.save(
        vRepo.create({
          org_id,
          product_id: p.product_id,
          sku,
          barcode: dto.barcode ?? null,
          variant_name: (dto.variant_name ?? 'Única').trim(),
          attrs: dto.attrs ?? {},
          price: Number(dto.price ?? 0).toFixed(2),
          cost: Number(dto.cost ?? 0).toFixed(2),
          is_active: true,
        }),
      );

      return { ...p, variants: [v] };
    });
  }

  async update(product_id: string, dto: UpdateProductDto) {
    const org_id = await this.getDefaultOrgId();
    const p = await this.productRepo.findOne({ where: { org_id, product_id } as any });
    if (!p) throw new NotFoundException('Producto no encontrado');

    if (dto.name !== undefined) p.name = dto.name;
    if (dto.description !== undefined) p.description = dto.description ?? null;
    if (dto.is_active !== undefined) p.is_active = dto.is_active;

    await this.productRepo.save(p);
    return this.get(product_id);
  }

  async createVariant(product_id: string, dto: CreateVariantDto) {
    const org_id = await this.getDefaultOrgId();
    const p = await this.productRepo.findOne({ where: { org_id, product_id } as any });
    if (!p) throw new NotFoundException('Producto no encontrado');

    const sku = (dto.sku ?? `SKU-${product_id}-${Date.now()}`).trim();
    if (!sku) throw new BadRequestException('SKU inválido');

    const v = await this.variantRepo.save(
      this.variantRepo.create({
        org_id,
        product_id,
        sku,
        barcode: dto.barcode ?? null,
        variant_name: dto.variant_name,
        attrs: dto.attrs ?? {},
        price: Number(dto.price ?? 0).toFixed(2),
        cost: Number(dto.cost ?? 0).toFixed(2),
        is_active: true,
      }),
    );

    return v;
  }

  async updateVariant(variant_id: string, dto: UpdateVariantDto) {
    const org_id = await this.getDefaultOrgId();
    const v = await this.variantRepo.findOne({ where: { org_id, variant_id } as any });
    if (!v) throw new NotFoundException('Variante no encontrada');

    if (dto.variant_name !== undefined) v.variant_name = dto.variant_name;
    if (dto.sku !== undefined) v.sku = dto.sku;
    if (dto.barcode !== undefined) v.barcode = dto.barcode ?? null;
    if (dto.attrs !== undefined) v.attrs = dto.attrs;
    if (dto.price !== undefined) v.price = Number(dto.price).toFixed(2);
    if (dto.cost !== undefined) v.cost = Number(dto.cost).toFixed(2);
    if (dto.is_active !== undefined) v.is_active = dto.is_active;

    return this.variantRepo.save(v);
  }
}
