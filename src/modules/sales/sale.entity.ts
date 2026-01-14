import { Column, CreateDateColumn, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';
import { DocType, SaleChannel, SaleStatus } from '../../common/enums';

@Entity('sales')
export class Sale {
  @PrimaryGeneratedColumn({ type: 'bigint', name: 'sale_id' })
  sale_id!: string;

  @Index()
  @Column({ type: 'bigint', name: 'org_id' })
  org_id!: string;

  @Index()
  @Column({ type: 'bigint', name: 'store_id' })
  store_id!: string;

  @Index()
  @Column({ type: 'bigint', name: 'terminal_id', nullable: true })
  terminal_id!: string | null;

  @Column({ type: 'timestamptz', name: 'sold_at' })
  sold_at!: Date;

  @Column({ type: 'enum', enum: SaleChannel, enumName: 'sale_channel', default: SaleChannel.POS })
  channel!: SaleChannel;

  @Column({ type: 'enum', enum: SaleStatus, enumName: 'sale_status', default: SaleStatus.PENDING })
  status!: SaleStatus;

  @Column({ type: 'enum', enum: DocType, enumName: 'doc_type', default: DocType.TICKET })
  doc_type!: DocType;

  @Column({ type: 'bigint', name: 'doc_number', nullable: true })
  doc_number!: string | null;

  @Column({ type: 'bigint', name: 'customer_person_id', nullable: true })
  customer_person_id!: string | null;

  @Column({ type: 'numeric', precision: 12, scale: 2, default: 0 })
  subtotal!: string;

  @Column({ type: 'numeric', precision: 12, scale: 2, default: 0 })
  tax!: string;

  @Column({ type: 'numeric', precision: 12, scale: 2, default: 0 })
  total!: string;

  @Column({ type: 'text', nullable: true })
  notes!: string | null;

  @Column({ type: 'boolean', name: 'allow_negative_override', default: false })
  allow_negative_override!: boolean;

  @Column({ type: 'text', name: 'override_reason', nullable: true })
  override_reason!: string | null;

  @Column({ type: 'bigint', name: 'created_by', nullable: true })
  created_by!: string | null;

  @CreateDateColumn({ type: 'timestamptz', name: 'created_at' })
  created_at!: Date;
}
