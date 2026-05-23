/* eslint-disable prettier/prettier */
/* eslint-disable @typescript-eslint/no-unsafe-argument */
/* eslint-disable @typescript-eslint/no-unsafe-enum-comparison */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { Injectable, Logger, UnauthorizedException } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { UserService } from '@/features/user/user.service';
import { TokenService } from './tokens/token.service';
import { RedisService } from '@/cache/redis.service';
import { ConfigService } from '@nestjs/config';
import * as argon2 from 'argon2';
import { JwtService } from '@nestjs/jwt';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { JwtPayload } from '@/common/types/jwt-payload.type';
import { HttpCustomException } from '@/exceptions/http-custom.exception';
import { RegisterResponseDto } from './dto/response.dto';
import { PinoLogger } from 'nestjs-pino';
import { firstValueFrom } from 'rxjs';
import { StatusUser } from '@/common/enums/estados.enum';
import { EmailService } from '@/email/email.service';
import { RoleUser } from '@/common/enums/roles.enum';

@Injectable()
export class AuthService {
  constructor(
    private readonly users: UserService,
    private readonly logger: PinoLogger,
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
    private readonly tokens: TokenService,
    private readonly redis: RedisService,
    private readonly httpService: HttpService,
    private readonly userService: UserService,
    private readonly emailService: EmailService,
  ) {}

  async register(key: string, password: string): Promise<RegisterResponseDto> {
    const client = this.redis.getClient();
    const data = await client.get(`Verificacion:${key}`);
    if (!data) {
      throw new HttpCustomException(400, 'Código de verificación inválido');
    }
    const dto = JSON.parse(data);
    const passwordHash = await argon2.hash(password);
    const user = await this.users.create({
      email: dto.email,
      password: passwordHash,
      fechaCreacion: new Date(),
      role: dto.role,
      empleadoID: dto.empleado,
      estado: StatusUser.ACTIVE,
    });

    if (!user || !user.id) {
      this.logger.error({
        action: 'register',
        email: dto.email,
        message: 'Error crítico: Usuario no se pudo crear',
      });
      throw new HttpCustomException(500, 'Error en el registro del usuario');
    }

    this.logger.info({
      action: 'register',
      email: dto.email,
      userId: user.id,
      message: 'Usuario registrado correctamente',
    });

    const pair = await this.tokens.signPair({
      id: String(user.id),
      email: user.email,
      role: user.role,
    });

    return {
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
      },
      ...pair,
    };
  }

  async registrarDatos(dto: RegisterDto) {
    const exists = await this.users.findByExists(dto.email);
    if (exists) {
      throw new HttpCustomException(400, 'El email ya está registrado');
    }
    const key = Math.floor(100000 + Math.random() * 900000).toString();
    const client = this.redis.getClient();
    await this.emailService.sendVerification(dto.email, key);
    await client.setex(`Verificacion:${key}`, 900, JSON.stringify(dto));
    return { message: 'Código de verificación enviado a tu email' };
  }

  async login(dto: LoginDto): Promise<RegisterResponseDto> {
    this.logger.info({
      action: 'login',
      email: dto.email,
      message: 'Intentando login',
    });

    if (dto.captchaToken) {
      const isValidCaptcha = await this.verifyRecaptcha(dto.captchaToken);
      if (!isValidCaptcha) {
        this.logger.warn({
          action: 'login',
          email: dto.email,
          message: 'reCAPTCHA inválido',
        });
        throw new HttpCustomException(400, 'reCAPTCHA inválido');
      }
    }

    const user = await this.users.findByEmail(dto.email);

    if (!user) {
      this.logger.warn({
        action: 'login',
        email: dto.email,
        message: 'Usuario no encontrado',
      });
      throw new HttpCustomException(401, 'Credenciales inválidas');
    }

    if (user.estado !== StatusUser.ACTIVE) {
      this.logger.warn({
        action: 'login',
        email: dto.email,
        userId: user.id,
        message: 'Usuario está inactivo',
      });
      throw new HttpCustomException(403, 'Usuario está inactivo');
    }

    const ok = await argon2.verify(user.password, dto.password);
    if (!ok) {
      this.logger.warn({
        action: 'login',
        email: dto.email,
        userId: user.id,
        message: 'Credenciales inválidas',
      });
      throw new HttpCustomException(401, 'Credenciales inválidas');
    }

    const pair = await this.tokens.signPair({
      id: String(user.id),
      email: user.email,
      role: user.role,
    });

    this.logger.info({
      action: 'login',
      email: dto.email,
      userId: user.id,
      message: 'Usuario ingresó correctamente',
    });

    return {
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
      },
      ...pair,
    };
  }

  async refresh(current: JwtPayload): Promise<Partial<RegisterResponseDto>> {
    this.logger.info({
      action: 'refresh',
      email: current.email,
      userId: current.sub,
      message: 'Petición de access token vía refresh token',
    });

    const client = this.redis.getClient();
    const ttlSec = this.parseTtlToSeconds(
      this.config.get<string>('JWT_REFRESH_TTL') ?? '7d',
    );
    await client.setex(`rt:blacklist:${current.jti}`, ttlSec, '1');
    const pair = await this.tokens.signPair({
      id: current.sub,
      email: current.email,
      role: current.role,
    });

    this.logger.info({
      action: 'refresh',
      email: current.email,
      userId: current.sub,
      message: 'Token refrescado correctamente',
    });

    return { ...pair };
  }

  async logout(current: JwtPayload) {
    const client = this.redis.getClient();
    const ttlSec = this.parseTtlToSeconds(
      this.config.get<string>('JWT_REFRESH_TTL') ?? '7d',
    );
    await client.setex(`rt:blacklist:${current.rjti}`, ttlSec, '1');
  }

  async enviarCodigoReset(email: string) {
    const user = await this.userService.findByEmail(email);
    if (!user) {
      return { message: 'usuario no existe' };
    }
    const key = Math.floor(100000 + Math.random() * 900000).toString();
    const client = this.redis.getClient();
    await this.emailService.sendPasswordReset(email, key);
    await client.setex(`recovery:${key}`, 900, user.email);
    return { message: 'Código de recuperación enviado a tu email' };
  }

  async resetPassword(key: string, newPassword: string) {
    const client = this.redis.getClient();
    const storedEmail = await client.get(`recovery:${key}`);
    if (!storedEmail) {
      throw new HttpCustomException(400, 'Código inválido o expirado');
    }
    const user = await this.userService.findByEmail(storedEmail);
    const passwordHash = await argon2.hash(newPassword);
    await this.userService.updatePassword(user.email, passwordHash);
    await client.del(`recovery:${key}`);
    return { message: 'Contraseña actualizada exitosamente' };
  }

  async autorizarModificaciones(user: JwtPayload, password: string) {
    if (user.role === RoleUser.ADMIN) {
      return true;
    }
    const usuario = await this.userService.findById(parseInt(user.sub));
    const ok = await argon2.verify(usuario.password, password);
    if (!ok) {
      throw new HttpCustomException(401, 'Contraseña incorrecta');
    }
    return true;
  }

  private parseTtlToSeconds(ttl: string): number {
    const m = ttl.match(/^(\d+)([smhd])$/);
    if (!m) return 7 * 24 * 3600;
    const val = parseInt(m[1], 10);
    return m[2] === 's'
      ? val
      : m[2] === 'm'
        ? val * 60
        : m[2] === 'h'
          ? val * 3600
          : val * 86400;
  }

  private async verifyRecaptcha(captchaToken: string): Promise<boolean> {
    const secretKey = this.config.get<string>('RECAPTCHA_SECRET_KEY');
    const url = this.config.get<string>('RECAPTCHA_URL') || '';
    const response = await firstValueFrom(
      this.httpService.post(url, null, {
        params: {
          secret: secretKey,
          response: captchaToken,
        },
      }),
    );
    if (!response || !response.data) {
      this.logger.error({
        action: 'verify-recaptcha',
        message: 'Error verificando reCAPTCHA: Sin respuesta',
      });
      throw new HttpCustomException(500, 'Error verificando reCAPTCHA');
    }
    return response.data?.success === true;
  }
}
