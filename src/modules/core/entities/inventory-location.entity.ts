import { Column, CreateDateColumn, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';
import { LocationType } from '../../../common/enums';

@Entity('inventory_locations')
export class InventoryLocation {
  @PrimaryGeneratedColumn({ type: 'bigint', name: 'location_id' })
  location_id!: string;

  @Index()
  @Column({ type: 'bigint', name: 'org_id' })
  org_id!: string;

  @Column({ type: 'bigint', name: 'store_id', nullable: true })
  store_id!: string | null;

  @Column({ type: 'enum', enum: LocationType, enumName: 'location_type' })
  type!: LocationType;

  @Column({ type: 'text' })
  code!: string;

  @Column({ type: 'text' })
  name!: string;

  @Column({ type: 'boolean', name: 'is_active', default: true })
  is_active!: boolean;

  @CreateDateColumn({ type: 'timestamptz', name: 'created_at' })
  created_at!: Date;
}
