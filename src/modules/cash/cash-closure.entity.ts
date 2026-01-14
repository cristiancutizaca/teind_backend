import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('cash_closures')
export class CashClosure {
  @PrimaryGeneratedColumn({ type: 'bigint', name: 'cash_closure_id' })
  cash_closure_id!: string;

  @Column({ type: 'bigint', name: 'cash_day_id', unique: true })
  cash_day_id!: string;

  @Column({ type: 'numeric', precision: 12, scale: 2, name: 'expected_cash', default: 0 })
  expected_cash!: string;

  @Column({ type: 'numeric', precision: 12, scale: 2, name: 'expected_digital', default: 0 })
  expected_digital!: string;

  @Column({ type: 'numeric', precision: 12, scale: 2, name: 'counted_cash', default: 0 })
  counted_cash!: string;

  @Column({ type: 'numeric', precision: 12, scale: 2, name: 'counted_digital', default: 0 })
  counted_digital!: string;

  @Column({ type: 'numeric', precision: 12, scale: 2, name: 'diff_cash', default: 0 })
  diff_cash!: string;

  @Column({ type: 'numeric', precision: 12, scale: 2, name: 'diff_digital', default: 0 })
  diff_digital!: string;

  @Column({ type: 'text', nullable: true })
  notes!: string | null;

  @Column({ type: 'bigint', name: 'created_by', nullable: true })
  created_by!: string | null;

  @CreateDateColumn({ type: 'timestamptz', name: 'created_at' })
  created_at!: Date;
}
