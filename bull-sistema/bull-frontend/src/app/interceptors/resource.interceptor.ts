import { HttpEvent, HttpHandler, HttpInterceptor, HttpInterceptorFn, HttpRequest } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { TokenService } from '../services/token.service';

@Injectable()
export class ResourceInterceptor implements HttpInterceptor {

  constructor(private readonly tokenService: TokenService) {}
  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    let intReq = req;
    const token = this.tokenService.getAccessToken();
    const hasAuthHeader = req.headers.has('Authorization');

    if (token !== null && !hasAuthHeader && !req.url.includes('/auth/login')) {
      intReq = req.clone({
        setHeaders: {
          Authorization: `Bearer ${token}`
        }
      });
    }
    return next.handle(intReq);
  }
}
