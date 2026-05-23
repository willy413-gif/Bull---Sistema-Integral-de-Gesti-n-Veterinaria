import { Injectable } from '@angular/core';
import { CookieService } from 'ngx-cookie-service';
import { environment } from '../../environments/environment.development';

@Injectable({
  providedIn: 'root'
})
export class TokenService {

  constructor(private cookieService: CookieService) { }

  getAccessToken(): string | null {
    return sessionStorage.getItem(environment.tokenAccess);
  }

  removeAccessToken():void {
    sessionStorage.removeItem(environment.tokenAccess);
  }

  setAccessToken(token:string):void {
    sessionStorage.setItem(environment.tokenAccess, token);
  }

  getRefreshToken(){
    return  this.cookieService.get('isactive');
  }

  getRoleUser(): string {
    return this.cookieService.get('isactive');
  }
}
