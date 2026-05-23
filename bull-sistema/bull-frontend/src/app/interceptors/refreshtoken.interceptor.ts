import { HttpErrorResponse, HttpEvent, HttpHandler, HttpInterceptor, HttpInterceptorFn, HttpRequest } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { catchError, Observable, switchMap, throwError } from 'rxjs';
import { TokenService } from '../services/token.service';
import { AuthService } from '../services/auth.service';
import { Router } from '@angular/router';
import { ResponseLogin } from '../auth/dto/auth.dto';
import Swal from 'sweetalert2';

@Injectable()
export class refreshtokenInterceptor implements HttpInterceptor {

  constructor(
    private readonly tokenService: TokenService,
    private readonly authService: AuthService,
    private readonly router: Router
  ) {}
  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {

    return next.handle(req).pipe(

      catchError((error: HttpErrorResponse) => {

        if (error.status === 401 && !req.url.includes('/auth/login') && !req.url.includes('/auth/refresh-token')) {

          return this.authService.refreshToken().pipe(

            switchMap((response: Partial<ResponseLogin>) => {

              if (response.access_token) {
                this.tokenService.setAccessToken(response.access_token);
                const refreshedReq = req.clone({
                  setHeaders: {
                    Authorization: `Bearer ${response.access_token}`
                  }
                });
                return next.handle(refreshedReq);

              } else {
                console.log('❌ No hay access_token en la respuesta del refresh token');
                return throwError(() => new Error('No access token received'));
              }
            }),

            catchError((refreshError) => {
              console.log('❌ Error en refresh token:', refreshError);

              // Limpiar tokens cuando el refresh falla
              this.tokenService.removeAccessToken();
              sessionStorage.clear();

              // Mostrar mensaje al usuario según el tipo de error
              if (refreshError.status === 401) {
                console.log('🔒 Sesión expirada - redirigiendo al login');
                this.showSessionExpiredMessage();
              } else {
                console.log('🔥 Error de servidor - redirigiendo al login');
                this.showServerErrorMessage();
              }
              
              // Redirigir después de mostrar el mensaje
              setTimeout(() => {
                this.router.navigate(['']);
              }, 2000);

              return throwError(() => refreshError);
            })

          );
        }
        console.log('⚠️ Error no manejado por interceptor:', error.status);
        return throwError(() => error);
      })
    );
  }

  private showSessionExpiredMessage(): void {
    Swal.fire({
      title: '¡Sesión Expirada!',
      text: 'Tu sesión ha expirado por inactividad. Por favor, inicia sesión nuevamente.',
      icon: 'warning',
      confirmButtonText: 'Entendido',
      confirmButtonColor: '#3085d6',
      allowOutsideClick: false,
      allowEscapeKey: false,
      timer: 5000,
      timerProgressBar: true
    });
  }

  private showServerErrorMessage(): void {
    Swal.fire({
      title: 'Error del Servidor',
      text: 'Ocurrió un problema con el servidor. Por favor, intenta nuevamente.',
      icon: 'error',
      confirmButtonText: 'Entendido',
      confirmButtonColor: '#d33',
      allowOutsideClick: false,
      allowEscapeKey: false,
      timer: 5000,
      timerProgressBar: true
    });
  }

  private showInvalidTokenMessage(): void {
    Swal.fire({
      title: 'Token Inválido',
      text: 'El token de autenticación no es válido. Por favor, inicia sesión nuevamente.',
      icon: 'warning',
      confirmButtonText: 'Entendido',
      confirmButtonColor: '#3085d6',
      allowOutsideClick: false,
      allowEscapeKey: false,
      timer: 5000,
      timerProgressBar: true
    });
  }
}
