import { Column, CreateDateColumn, Entity, Index, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';
import { Role } from '../../common/enums';

@Entity('users')
export class User {
  // bigint en Postgres: lo exponemos como string para evitar overflow en JS.
  @PrimaryGeneratedColumn({ type: 'bigint', name: 'user_id' })
  user_id!: string;

  @Column({ type: 'bigint', name: 'org_id' })
  org_id!: string;

  @Index()
  @Column({ type: 'text' })
  email!: string;

  @Column({ type: 'text', name: 'password_hash' })
  password_hash!: string;

  @Column({ type: 'text', name: 'full_name' })
  full_name!: string;

  @Column({
    type: 'enum',
    enum: Role,
    enumName: 'user_role',
    default: Role.CASHIER,
  })
  role!: Role;

  @Column({ type: 'bigint', name: 'default_store_id', nullable: true })
  default_store_id!: string | null;

  @Column({ type: 'boolean', name: 'is_active', default: true })
  is_active!: boolean;

  @CreateDateColumn({ type: 'timestamptz', name: 'created_at' })
  created_at!: Date;

  @UpdateDateColumn({ type: 'timestamptz', name: 'updated_at' })
  updated_at!: Date;
}
