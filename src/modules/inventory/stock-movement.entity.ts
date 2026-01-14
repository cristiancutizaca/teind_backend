import { Column, CreateDateColumn, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';
import { InventoryMovementType } from '../../common/enums';

@Entity('inventory_movements')
export class InventoryMovement {
  @PrimaryGeneratedColumn({ type: 'bigint', name: 'inv_move_id' })
  inv_move_id!: string;

  @Index()
  @Column({ type: 'bigint', name: 'org_id' })
  org_id!: string;

  @Index()
  @Column({ type: 'bigint', name: 'variant_id' })
  variant_id!: string;

  @Index()
  @Column({ type: 'bigint', name: 'location_id' })
  location_id!: string;

  @Column({ type: 'enum', enum: InventoryMovementType, enumName: 'inv_move_type' })
  move_type!: InventoryMovementType;

  @Column({ type: 'int' })
  qty!: number;

  @Column({ type: 'text' })
  reason!: string;

  @Column({ type: 'bigint', name: 'ref_sale_id', nullable: true })
  ref_sale_id!: string | null;

  @Column({ type: 'bigint', name: 'created_by', nullable: true })
  created_by!: string | null;

  @CreateDateColumn({ type: 'timestamptz', name: 'created_at' })
  created_at!: Date;
}
