import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';
import { Repository } from 'typeorm';
import { Role, LocationType } from '../../common/enums';
import { Org } from '../core/entities/org.entity';
import { Store } from '../core/entities/store.entity';
import { InventoryLocation } from '../core/entities/inventory-location.entity';
import { Terminal } from '../terminals/terminal.entity';
import { User } from '../users/user.entity';

@Injectable()
export class SeedService implements OnModuleInit {
  private readonly log = new Logger('SeedService');

  constructor(
    private readonly cfg: ConfigService,
    @InjectRepository(Org) private readonly orgRepo: Repository<Org>,
    @InjectRepository(Store) private readonly storeRepo: Repository<Store>,
    @InjectRepository(InventoryLocation) private readonly locRepo: Repository<InventoryLocation>,
    @InjectRepository(Terminal) private readonly terminalRepo: Repository<Terminal>,
    @InjectRepository(User) private readonly userRepo: Repository<User>,
  ) {}

  async onModuleInit() {
    await this.ensureCore();
    await this.ensureSuperAdmin();
  }

  private async ensureCore() {
    const d = this.cfg.get<any>('defaults');

    // ORG
    let org = await this.orgRepo.findOne({ where: { code: d.orgCode } });
    if (!org) {
      org = await this.orgRepo.save(this.orgRepo.create({ code: d.orgCode, name: d.orgName }));
      this.log.log(`Created org ${org.code}`);
    }

    // STORE CENTRAL
    let store = await this.storeRepo.findOne({ where: { org_id: org.org_id, code: d.storeCode } as any });
    if (!store) {
      store = await this.storeRepo.save(this.storeRepo.create({ org_id: org.org_id, code: d.storeCode, name: d.storeName, is_active: true }));
      this.log.log(`Created store ${store.code}`);
    }

    // LOCATIONS
    const ensureLoc = async (code: string, name: string, type: LocationType, storeId: string | null) => {
      let loc = await this.locRepo.findOne({ where: { org_id: org.org_id, code } as any });
      if (!loc) {
        loc = await this.locRepo.save(this.locRepo.create({ org_id: org.org_id, store_id: storeId, type, code, name, is_active: true }));
        this.log.log(`Created location ${code}`);
      }
    };

    // Org-level central warehouse (por ahora central = tienda1, pero lo dejamos org-level)
    await ensureLoc(d.centralWarehouseCode, 'Almacén Central', LocationType.CENTRAL_WAREHOUSE, null);

    // Store front (mostrador)
    await ensureLoc(d.storeFrontCode, 'Mostrador Central', LocationType.STORE_FRONT, store.store_id);

    // TERMINAL
    let terminal = await this.terminalRepo.findOne({ where: { org_id: org.org_id, code: d.terminalCode } as any });
    if (!terminal) {
      terminal = await this.terminalRepo.save(
        this.terminalRepo.create({ org_id: org.org_id, store_id: store.store_id, code: d.terminalCode, name: d.terminalName, is_active: true }),
      );
      this.log.log(`Created terminal ${terminal.code}`);
    }
  }

  private async ensureSuperAdmin() {
    const d = this.cfg.get<any>('defaults');
    const seed = this.cfg.get<any>('seed');

    const org = await this.orgRepo.findOneOrFail({ where: { code: d.orgCode } });
    const email = (seed.superAdminEmail as string).toLowerCase();

    const exists = await this.userRepo.findOne({ where: { org_id: org.org_id, email } as any });
    if (exists) return;

    const password_hash = await bcrypt.hash(seed.superAdminPassword as string, 10);

    await this.userRepo.save(
      this.userRepo.create({
        org_id: org.org_id,
        email,
        password_hash,
        full_name: 'Super Admin',
        role: Role.SUPER_ADMIN,
        default_store_id: null, // como pediste: primeras cuentas pueden ir sin sucursal asignada
        is_active: true,
      }),
    );

    this.log.log(`Seeded SUPER_ADMIN: ${email}`);
  }
}
