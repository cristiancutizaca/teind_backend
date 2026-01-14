import { Injectable, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Org } from '../core/entities/org.entity';
import { Store } from '../core/entities/store.entity';
import { Terminal } from './terminal.entity';
import { CreateTerminalDto } from './dto/create-terminal.dto';
import { UpdateTerminalDto } from './dto/update-terminal.dto';

@Injectable()
export class TerminalsService {
  constructor(
    private readonly cfg: ConfigService,
    @InjectRepository(Org) private readonly orgRepo: Repository<Org>,
    @InjectRepository(Store) private readonly storeRepo: Repository<Store>,
    @InjectRepository(Terminal) private readonly repo: Repository<Terminal>,
  ) {}

  private async getDefaultOrgId(): Promise<string> {
    const d = this.cfg.get<any>('defaults');
    const org = await this.orgRepo.findOneOrFail({ where: { code: d.orgCode } });
    return org.org_id;
  }

  private async getDefaultStoreId(org_id: string): Promise<string> {
    const d = this.cfg.get<any>('defaults');
    const store = await this.storeRepo.findOne({ where: { org_id, code: d.storeCode } as any });
    if (!store) throw new NotFoundException('Store CENTRAL no existe (seed no corrió)');
    return store.store_id;
  }

  async list() {
    const org_id = await this.getDefaultOrgId();
    return this.repo.find({ where: { org_id } as any, order: { created_at: 'ASC' } });
  }

  async create(dto: CreateTerminalDto) {
    const org_id = await this.getDefaultOrgId();
    const store_id = dto.store_id ?? (await this.getDefaultStoreId(org_id));

    return this.repo.save(
      this.repo.create({
        org_id,
        store_id,
        code: dto.code,
        name: dto.name,
        is_active: dto.is_active ?? true,
      }),
    );
  }

  async update(terminal_id: string, dto: UpdateTerminalDto) {
    const org_id = await this.getDefaultOrgId();
    const t = await this.repo.findOne({ where: { org_id, terminal_id } as any });
    if (!t) throw new NotFoundException('Terminal no encontrado');

    if (dto.name !== undefined) t.name = dto.name;
    if (dto.code !== undefined) t.code = dto.code;
    if (dto.is_active !== undefined) t.is_active = dto.is_active;
    if (dto.store_id !== undefined) t.store_id = dto.store_id as any;
    return this.repo.save(t);
  }

  findById(terminal_id: string) {
    return this.repo.findOne({ where: { terminal_id } as any });
  }
}
