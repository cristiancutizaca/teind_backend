import { Column, CreateDateColumn, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';
import { PersonDocType } from '../../common/enums';

@Entity('people')
export class Person {
  @PrimaryGeneratedColumn({ type: 'bigint', name: 'person_id' })
  person_id!: string;

  @Index()
  @Column({ type: 'bigint', name: 'org_id' })
  org_id!: string;

  @Column({ type: 'enum', enum: PersonDocType, enumName: 'person_doc_type', name: 'doc_type', default: PersonDocType.OTHER })
  doc_type!: PersonDocType;

  @Column({ type: 'text', name: 'doc_number' })
  doc_number!: string;

  @Column({ type: 'text', name: 'name' })
  name!: string;

  @Column({ type: 'text', nullable: true })
  address!: string | null;

  @Column({ type: 'text', nullable: true })
  phone!: string | null;

  @CreateDateColumn({ type: 'timestamptz', name: 'created_at' })
  created_at!: Date;
}
