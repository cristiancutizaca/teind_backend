import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';
import { Repository } from 'typeorm';
import { Role } from '../../common/enums';
import { User } from './user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User) private readonly repo: Repository<User>,
  ) {}

  async create(dto: CreateUserDto): Promise<User> {
    const password_hash = await bcrypt.hash(dto.password, 10);
    const user = this.repo.create({
      org_id: dto.org_id,
      email: dto.email.toLowerCase(),
      password_hash,
      full_name: dto.full_name ?? 'Sin nombre',
      role: (dto.role ?? Role.CASHIER) as any,
      default_store_id: dto.default_store_id ?? null,
      is_active: dto.is_active ?? true,
    });
    return this.repo.save(user);
  }

  findById(id: string) {
    return this.repo.findOne({ where: { user_id: id } as any });
  }

  findByEmail(email: string) {
    return this.repo.findOne({ where: { email: email.toLowerCase() } });
  }

  list() {
    return this.repo.find({ order: { created_at: 'DESC' } });
  }

  async update(id: string, dto: UpdateUserDto): Promise<User> {
    const user = await this.repo.findOneOrFail({ where: { user_id: id } as any });
    if (dto.password) user.password_hash = await bcrypt.hash(dto.password, 10);
    if (dto.full_name !== undefined) user.full_name = dto.full_name;
    if (dto.role) user.role = dto.role;
    if (dto.is_active !== undefined) user.is_active = dto.is_active;
    if (dto.default_store_id !== undefined) user.default_store_id = dto.default_store_id as any;
    return this.repo.save(user);
  }
}
