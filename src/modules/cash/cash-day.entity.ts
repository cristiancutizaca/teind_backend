import { Column, CreateDateColumn, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';
import { CashDayStatus } from '../../common/enums';

@Entity('cash_days')
export class CashDay {
  @PrimaryGeneratedColumn({ type: 'bigint', name: 'cash_day_id' })
  cash_day_id!: string;

  @Index()
  @Column({ type: 'bigint', name: 'org_id' })
  org_id!: string;

  @Index()
  @Column({ type: 'bigint', name: 'store_id' })
  store_id!: string;

  @Column({ type: 'date' })
  day!: string;

  @Index()
  @Column({ type: 'bigint', name: 'terminal_id' })
  terminal_id!: string;

  @Column({ type: 'enum', enum: CashDayStatus, enumName: 'cash_day_status', default: CashDayStatus.OPEN })
  status!: CashDayStatus;

  @CreateDateColumn({ type: 'timestamptz', name: 'opened_at' })
  opened_at!: Date;

  @Column({ type: 'bigint', name: 'opened_by', nullable: true })
  opened_by!: string | null;

  @Column({ type: 'timestamptz', name: 'closed_at', nullable: true })
  closed_at!: Date | null;

  @Column({ type: 'bigint', name: 'closed_by', nullable: true })
  closed_by!: string | null;

  @Column({ type: 'timestamptz', name: 'reopened_at', nullable: true })
  reopened_at!: Date | null;

  @Column({ type: 'bigint', name: 'reopened_by', nullable: true })
  reopened_by!: string | null;

  @Column({ type: 'text', name: 'reopen_reason', nullable: true })
  reopen_reason!: string | null;
}
