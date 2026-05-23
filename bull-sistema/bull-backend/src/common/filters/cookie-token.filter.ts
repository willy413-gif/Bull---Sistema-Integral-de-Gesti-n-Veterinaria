/* eslint-disable prettier/prettier */
/* eslint-disable @typescript-eslint/no-unsafe-return */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { Response } from 'express';
import { SET_REFRESH_COOKIE } from '../decorators/coki-token.decorator';
import { Reflector } from '@nestjs/core';

@Injectable()
export class CookieTokenFilter implements NestInterceptor {
  constructor(private readonly reflector: Reflector) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const shouldSetCookie = this.reflector.get<boolean>(
      SET_REFRESH_COOKIE,
      context.getHandler(),
    );
    if (!shouldSetCookie) {
      return next.handle();
    }
    const response = context.switchToHttp().getResponse<Response>();

    return next.handle().pipe(
      map((data) => {
        if (data && data.refresh_token) {
          response.cookie('refresh_token', data.refresh_token, {
            httpOnly: true,
            sameSite: 'strict',
            secure: process.env.NODE_ENV === 'production',
            maxAge: 7 * 24 * 60 * 60 * 1000,
          });
          response.cookie('isactive', data.user.role, {
            httpOnly: false,
            sameSite: 'lax',
            secure: process.env.NODE_ENV === 'production',
            maxAge: 7 * 24 * 60 * 60 * 1000,
          });
          const { refresh_token, ...responseWithoutRefreshToken } = data;
          return responseWithoutRefreshToken;
        }

        return data;
      }),
    );
  }
}
