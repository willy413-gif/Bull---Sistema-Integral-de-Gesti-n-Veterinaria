/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-argument */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-return */
import {
  Body,
  Controller,
  Post,
  Req,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { JwtAccessGuard } from '@/common/guards/jwt-access.guard';
import { JwtRefreshGuard } from '@/common/guards/jwt-refresh.guard';
import { SetRefreshCookie } from '@/common/decorators/coki-token.decorator';
import { CookieTokenFilter } from '@/common/filters/cookie-token.filter';
import { GetUser } from '@/common/decorators/get-user.decorator';
import { JwtPayload } from '@/common/types/jwt-payload.type';
import { RoleUser } from '@/common/enums/roles.enum';
import { RolesGuard } from '@/common/guards/roles.guard';
import { Roles } from '@/common/decorators/roles.decorator';

@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Post('register-datos')
  @UseGuards(JwtAccessGuard, RolesGuard)
  @Roles(RoleUser.ADMIN)
  registerDatos(@Body() dto: RegisterDto) {
    return this.auth.registrarDatos(dto);
  }

  @Post('register')
  register(@Body('key') key: string, @Body('password') password: string) {
    return this.auth.register(key, password);
  }

  @Post('login')
  @UseInterceptors(CookieTokenFilter)
  @SetRefreshCookie()
  login(@Body() dto: LoginDto) {
    return this.auth.login(dto);
  }

  @Post('logout')
  @UseGuards(JwtAccessGuard)
  logout(@Req() req: any) {
    return this.auth.logout(req.user);
  }

  @Post('refresh-token')
  @UseInterceptors(CookieTokenFilter)
  @SetRefreshCookie()
  @UseGuards(JwtRefreshGuard)
  refresh(@Req() req: any) {
    return this.auth.refresh(req.user);
  }

  @Post('autorizar-modificaciones')
  @UseGuards(JwtAccessGuard)
  async cambiarPassword(
    @GetUser() user: JwtPayload,
    @Body('password') password: string,
  ) {
    return this.auth.autorizarModificaciones(user, password);
  }

  @Post('recuperar-password')
  async recuperarPassword(@Body('email') email: string) {
    return this.auth.enviarCodigoReset(email);
  }

  @Post('reset-password')
  async resetPassword(
    @Body('key') key: string,
    @Body('newPassword') newPassword: string,
  ) {
    return this.auth.resetPassword(key, newPassword);
  }
}
