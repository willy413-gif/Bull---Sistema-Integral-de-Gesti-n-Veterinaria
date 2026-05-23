/* eslint-disable @typescript-eslint/no-unsafe-return */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { RedisService } from 'src/cache/redis.service';
import { JwtPayload } from 'src/common/types/jwt-payload.type';
import { HttpCustomException } from '@/exceptions/http-custom.exception';
import { Request } from 'express';

@Injectable()
export class JwtRefreshStrategy extends PassportStrategy(
  Strategy,
  'jwt-refresh',
) {
  constructor(
    config: ConfigService,
    private readonly redis: RedisService,
  ) {
    const jwtRefreshSecret = config.get<string>('JWT_REFRESH_SECRET');
    if (!jwtRefreshSecret) {
      throw new HttpCustomException(500, 'JWT_REFRESH_SECRET no encontrado');
    }
    super({
      jwtFromRequest: ExtractJwt.fromExtractors([
        (request: Request) => {
          const refreshToken = request?.cookies?.['refresh_token'];
          return refreshToken;
        },
      ]),
      ignoreExpiration: false,
      secretOrKey: jwtRefreshSecret,
    });
  }
  async validate(payload: JwtPayload) {
    const client = this.redis.getClient();
    const blocked = await client.get(`rt:blacklist:${payload.rjti}`);
    if (blocked) {
      throw new HttpCustomException(401, 'refresh Token está revocado', {
        jti: payload.jti,
        email: payload.email,
      });
    }
    return payload;
  }
}
