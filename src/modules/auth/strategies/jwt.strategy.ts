import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { UsersService } from '../../users/users.service';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(cfg: ConfigService, private readonly users: UsersService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: cfg.get<string>('jwt.secret'),
    });
  }

  async validate(payload: any) {
    const user = await this.users.findById(payload.sub);
    // lo que retornes aquí queda en req.user
    return user
      ? {
          user_id: user.user_id,
          org_id: user.org_id,
          default_store_id: user.default_store_id,
          email: user.email,
          role: user.role,
          full_name: user.full_name,
        }
      : null;
  }
}
