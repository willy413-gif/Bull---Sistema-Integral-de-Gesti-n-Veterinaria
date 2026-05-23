import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot, UrlTree } from '@angular/router';
import { Observable } from 'rxjs';
import { TokenService } from '../services/token.service';

@Injectable()
export class AuthorizationGuard {

  constructor(private TokenService: TokenService, private router:Router) { }

  canActivate(route:ActivatedRouteSnapshot, state:RouterStateSnapshot): Observable<boolean | UrlTree> | Promise<boolean | UrlTree> | boolean | UrlTree {
    if (this.TokenService.getAccessToken()) {
      let requiredRoles = route.data['role'];
      let userRole = this.TokenService.getRoleUser();

      if(requiredRoles.includes(userRole)){
        return true;
      }
    }
    return false
  }
}
