import { Column, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';

@Entity('sale_items')
export class SaleItem {
  @PrimaryGeneratedColumn({ type: 'bigint', name: 'sale_item_id' })
  sale_item_id!: string;

  @Index()
  @Column({ type: 'bigint', name: 'sale_id' })
  sale_id!: string;

  @Index()
  @Column({ type: 'bigint', name: 'variant_id' })
  variant_id!: string;

  @Column({ type: 'text', name: 'sku_snapshot' })
  sku_snapshot!: string;

  @Column({ type: 'text', name: 'name_snapshot' })
  name_snapshot!: string;

  @Column({ type: 'int' })
  qty!: number;

  @Column({ type: 'numeric', precision: 12, scale: 2, name: 'unit_price_list' })
  unit_price_list!: string;

  @Column({ type: 'numeric', precision: 12, scale: 2, name: 'unit_price_sold' })
  unit_price_sold!: string;

  @Column({ type: 'numeric', precision: 12, scale: 2, name: 'discount_amount', default: 0 })
  discount_amount!: string;

  @Column({ type: 'numeric', precision: 12, scale: 2, name: 'line_total' })
  line_total!: string;
}
