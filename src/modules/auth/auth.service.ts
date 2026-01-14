import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { UsersService } from '../users/users.service';

@Injectable()
export class AuthService {
  constructor(
    private readonly users: UsersService,
    private readonly jwt: JwtService,
  ) {}

  async validateUser(email: string, pass: string) {
    const user = await this.users.findByEmail(email);
    if (!user || !user.is_active) throw new UnauthorizedException('Credenciales inválidas');
    const ok = await bcrypt.compare(pass, user.password_hash);
    if (!ok) throw new UnauthorizedException('Credenciales inválidas');
    return user;
  }

  async login(user: any) {
    const payload = { sub: user.user_id, role: user.role, email: user.email, org_id: user.org_id };
    return {
      access_token: await this.jwt.signAsync(payload),
      user: {
        user_id: user.user_id,
        org_id: user.org_id,
        default_store_id: user.default_store_id,
        email: user.email,
        role: user.role,
        full_name: user.full_name,
      },
    };
  }
}
