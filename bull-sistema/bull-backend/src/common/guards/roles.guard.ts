/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core/services/reflector.service';
import { ROLES_KEY } from '../decorators/roles.decorator';
import { HttpCustomException } from '@/exceptions/http-custom.exception';
import { RoleUser } from '../enums/roles.enum';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(ctx: ExecutionContext): boolean {
    const required = this.reflector.getAllAndOverride<RoleUser[]>(ROLES_KEY, [
      ctx.getHandler(),
      ctx.getClass(),
    ]);
    if (!required?.length) return true;
    const req = ctx.switchToHttp().getRequest();
    const user = req.user as { role?: RoleUser };
    if (!user || !user.role || !required.includes(user.role)) {
      throw new HttpCustomException(403, 'Rol insuficiente');
    }
    return true;
  }
}
