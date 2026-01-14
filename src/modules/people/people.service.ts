import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Person } from './person.entity';
import { UpsertPersonDto } from './dto/upsert-person.dto';
import { Org } from '../core/entities/org.entity';
import { PersonDocType } from '../../common/enums';

@Injectable()
export class PeopleService {
  constructor(
    private readonly cfg: ConfigService,
    @InjectRepository(Person) private readonly repo: Repository<Person>,
    @InjectRepository(Org) private readonly orgRepo: Repository<Org>,
  ) {}

  private async getDefaultOrgId(): Promise<string> {
    const d = this.cfg.get<any>('defaults');
    const org = await this.orgRepo.findOneOrFail({ where: { code: d.orgCode } });
    return org.org_id;
  }

  private normalizeDocType(input: string): PersonDocType {
    const v = (input ?? 'OTHER').toUpperCase();
    if (v === 'DNI') return PersonDocType.DNI;
    if (v === 'RUC') return PersonDocType.RUC;
    // CE/PAS/OTROS -> OTHER
    return PersonDocType.OTHER;
  }

  async findByDoc(org_id: string, doc_type: PersonDocType, doc_number: string) {
    return this.repo.findOne({ where: { org_id, doc_type, doc_number } as any });
  }

  async upsert(dto: UpsertPersonDto) {
    const org_id = await this.getDefaultOrgId();
    const doc_type = this.normalizeDocType(dto.doc_type);

    const existing = await this.findByDoc(org_id, doc_type, dto.doc_number);
    if (existing) {
      existing.name = dto.name;
      existing.address = dto.address ?? null;
      existing.phone = dto.phone ?? null;
      return this.repo.save(existing);
    }

    return this.repo.save(
      this.repo.create({
        org_id,
        doc_type,
        doc_number: dto.doc_number,
        name: dto.name,
        address: dto.address ?? null,
        phone: dto.phone ?? null,
      }),
    );
  }

  async list() {
    const org_id = await this.getDefaultOrgId();
    return this.repo.find({ where: { org_id } as any, order: { created_at: 'DESC' } });
  }
}
