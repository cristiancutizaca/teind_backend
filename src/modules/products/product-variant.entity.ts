import { Column, CreateDateColumn, Entity, Index, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';

@Entity('product_variants')
export class ProductVariant {
  @PrimaryGeneratedColumn({ type: 'bigint', name: 'variant_id' })
  variant_id!: string;

  @Index()
  @Column({ type: 'bigint', name: 'org_id' })
  org_id!: string;

  @Index()
  @Column({ type: 'bigint', name: 'product_id' })
  product_id!: string;

  @Column({ type: 'text' })
  sku!: string;

  @Column({ type: 'text', nullable: true })
  barcode!: string | null;

  @Column({ type: 'text', name: 'variant_name' })
  variant_name!: string;

  @Column({ type: 'jsonb', default: {} })
  attrs!: Record<string, any>;

  @Column({ type: 'numeric', precision: 12, scale: 2, default: 0 })
  price!: string;

  @Column({ type: 'numeric', precision: 12, scale: 2, default: 0 })
  cost!: string;

  @Column({ type: 'boolean', name: 'is_active', default: true })
  is_active!: boolean;

  @CreateDateColumn({ type: 'timestamptz', name: 'created_at' })
  created_at!: Date;

  @UpdateDateColumn({ type: 'timestamptz', name: 'updated_at' })
  updated_at!: Date;
}
