import { Column, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';

@Entity('variant_stocks')
export class VariantStock {
  @PrimaryGeneratedColumn({ type: 'bigint', name: 'variant_stock_id' })
  variant_stock_id!: string;

  @Index()
  @Column({ type: 'bigint', name: 'variant_id' })
  variant_id!: string;

  @Index()
  @Column({ type: 'bigint', name: 'location_id' })
  location_id!: string;

  @Column({ type: 'int', default: 0 })
  qty!: number;
}
