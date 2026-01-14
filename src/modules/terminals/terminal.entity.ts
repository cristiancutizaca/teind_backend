import { Column, CreateDateColumn, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';

@Entity('terminals')
export class Terminal {
  @PrimaryGeneratedColumn({ type: 'bigint', name: 'terminal_id' })
  terminal_id!: string;

  @Index()
  @Column({ type: 'bigint', name: 'org_id' })
  org_id!: string;

  @Index()
  @Column({ type: 'bigint', name: 'store_id' })
  store_id!: string;

  @Column({ type: 'text' })
  code!: string;

  @Column({ type: 'text' })
  name!: string;

  @Column({ type: 'boolean', name: 'is_active', default: true })
  is_active!: boolean;

  @CreateDateColumn({ type: 'timestamptz', name: 'created_at' })
  created_at!: Date;
}
