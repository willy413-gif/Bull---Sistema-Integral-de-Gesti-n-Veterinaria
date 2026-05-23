// En src/common/decorators/set-refresh-cookie.decorator.ts
import { SetMetadata } from '@nestjs/common';

export const SET_REFRESH_COOKIE = 'set_refresh_cookie';
export const SetRefreshCookie = () => SetMetadata(SET_REFRESH_COOKIE, true);
