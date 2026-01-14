import { Column, CreateDateColumn, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';
import { CashCategory, CashMovementType, ExtDocType, PaymentMethod } from '../../common/enums';

@Entity('cash_movements')
export class CashMovement {
  @PrimaryGeneratedColumn({ type: 'bigint', name: 'cash_move_id' })
  cash_move_id!: string;

  @Index()
  @Column({ type: 'bigint', name: 'cash_day_id' })
  cash_day_id!: string;

  @Index()
  @Column({ type: 'bigint', name: 'org_id' })
  org_id!: string;

  @Index()
  @Column({ type: 'bigint', name: 'store_id' })
  store_id!: string;

  @Column({ type: 'enum', enum: CashMovementType, enumName: 'cash_move_type' })
  move_type!: CashMovementType;

  @Column({ type: 'enum', enum: CashCategory, enumName: 'cash_category' })
  category!: CashCategory;

  @Column({ type: 'numeric', precision: 12, scale: 2 })
  amount!: string;

  @Column({ type: 'enum', enum: PaymentMethod, enumName: 'pay_method', name: 'payment_method', default: PaymentMethod.CASH })
  payment_method!: PaymentMethod;

  @Column({ type: 'bigint', name: 'sale_id', nullable: true })
  sale_id!: string | null;

  @Column({ type: 'bigint', name: 'person_id', nullable: true })
  person_id!: string | null;

  @Column({ type: 'enum', enum: ExtDocType, enumName: 'ext_doc_type', name: 'doc_type', default: ExtDocType.NONE })
  doc_type!: ExtDocType;

  @Column({ type: 'text', name: 'doc_number', nullable: true })
  doc_number!: string | null;

  @Column({ type: 'text', nullable: true })
  notes!: string | null;

  @Column({ type: 'bigint', name: 'created_by', nullable: true })
  created_by!: string | null;

  @CreateDateColumn({ type: 'timestamptz', name: 'created_at' })
  created_at!: Date;

  @Column({ type: 'boolean', name: 'is_post_close_adjustment', default: false })
  is_post_close_adjustment!: boolean;

  @Column({ type: 'boolean', name: 'is_voided', default: false })
  is_voided!: boolean;

  @Column({ type: 'bigint', name: 'voided_by', nullable: true })
  voided_by!: string | null;

  @Column({ type: 'timestamptz', name: 'voided_at', nullable: true })
  voided_at!: Date | null;

  @Column({ type: 'text', name: 'void_reason', nullable: true })
  void_reason!: string | null;
}
