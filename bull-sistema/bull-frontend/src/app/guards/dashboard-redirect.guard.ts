import { Injectable } from '@angular/core';
import { CanActivate, Router, ActivatedRouteSnapshot, RouterStateSnapshot, UrlTree } from '@angular/router';
import { TokenService } from '../services/token.service';
import { RoleUser } from '../commom/enums/roles.enum';

@Injectable({
  providedIn: 'root'
})
export class DashboardRedirectGuard implements CanActivate {

  constructor(
    private tokenService: TokenService,
    private router: Router
  ) {}

  canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): boolean | UrlTree {
    try {
      const userRole = this.tokenService.getRoleUser();

      if (!userRole) {
        return this.router.parseUrl('/login');
      }

      if (state.url === '/home/dashboard' || state.url === '/home/dashboard/') {
        if (userRole === RoleUser.ADMIN) {
          return this.router.parseUrl('/home/dashboard/admin');
        } else if (userRole === RoleUser.VETERINARIO) {
          return this.router.parseUrl('/home/dashboard/veterinario');
        } else if (userRole === RoleUser.RECEPCIONISTA) {
          return this.router.parseUrl('/home/dashboard/recepcionista');
        } else {
          return this.router.parseUrl('/home/dashboard/recepcionista');
        }
      }
      return true;

    } catch (error) {
      console.error(' Error al obtener roles:', error);
      return this.router.parseUrl('/login');
    }
  }
}
