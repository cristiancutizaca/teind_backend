import { Column, CreateDateColumn, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';
import { PaymentMethod } from '../../common/enums';

@Entity('payments')
export class Payment {
  @PrimaryGeneratedColumn({ type: 'bigint', name: 'payment_id' })
  payment_id!: string;

  @Index()
  @Column({ type: 'bigint', name: 'sale_id' })
  sale_id!: string;

  @Column({ type: 'enum', enum: PaymentMethod, enumName: 'pay_method', name: 'method' })
  method!: PaymentMethod;

  @Column({ type: 'numeric', precision: 12, scale: 2 })
  amount!: string;

  @Column({ type: 'text', nullable: true })
  reference!: string | null;

  @Column({ type: 'timestamptz', name: 'paid_at' })
  paid_at!: Date;

  @CreateDateColumn({ type: 'timestamptz', name: 'created_at' })
  created_at!: Date;
}
