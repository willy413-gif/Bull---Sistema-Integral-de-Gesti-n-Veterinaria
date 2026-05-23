import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivateFn, Router, RouterStateSnapshot, UrlTree } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { Observable } from 'rxjs';
import { TokenService } from '../services/token.service';

@Injectable()
export class AuthGuard {

  constructor(private tokenService: TokenService, private router:Router) { }
  canActivate():  Observable<boolean | UrlTree> | Promise<boolean | UrlTree> | boolean | UrlTree {
    if (this.tokenService.getRefreshToken()) {
      return true;
    } else {
      this.router.navigateByUrl('');
      return false;
    }
  }
}
