import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AuthService } from '../services/auth.service';
import { Router } from '@angular/router';
import Swal from 'sweetalert2'
import { environment } from '../../environments/environment';
import { TokenService } from '../services/token.service';
import { CookieService } from 'ngx-cookie-service';

@Component({
  selector: 'app-auth',
  templateUrl: './auth.component.html',
  styleUrls: ['./auth.component.css',]
})
export class AuthComponent implements OnInit {
  public loginForm !: FormGroup;
  public siteKey = environment.recaptchaSiteKey;
  public captchaToken: string | null = null;
  public recaptchaLoaded = false;
  public isLoading = false;

  constructor(
    private fb: FormBuilder,
    private authservice:AuthService ,
    private tokenService: TokenService,
    private cookieService: CookieService,
    private router: Router) { }

  ngOnInit(): void {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]]
    });

    (window as any).grecaptchaCallback = (token: string) => {
      this.onCaptchaResolved(token);
    };
    this.waitForRecaptcha();
  }

  private waitForRecaptcha(): void {
    const checkRecaptcha = () => {
      if ((window as any).grecaptcha && (window as any).grecaptcha.render) {
        setTimeout(() => {
          const element = document.getElementById('recaptcha-element');
          if (element && !element.hasChildNodes()) {
            (window as any).grecaptcha.render('recaptcha-element', {
              'sitekey': this.siteKey,
              'callback': 'grecaptchaCallback'
            });
          }
          this.recaptchaLoaded = true;
        }, 100);
      } else {
        setTimeout(checkRecaptcha, 100);
      }
    };
    checkRecaptcha();
  }

  onCaptchaResolved(token: string): void {
    this.captchaToken = token;
  }

  login():void{
    if (this.isLoading) {
      return;
    }

    let email= this.loginForm.value.email;
    let password= this.loginForm.value.password;

    if (!this.loginForm.valid) {
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Por favor completa todos los campos requeridos'
      });
      return;
    }

    if (!this.captchaToken) {
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Por favor completa el reCAPTCHA'
      });
      return;
    }

    this.isLoading = true;

    this.authservice.login({ email, password, captchaToken: this.captchaToken }).subscribe({
      next: (response) => {
        this.isLoading = false;

        this.tokenService.setAccessToken(response.access_token);

        // Obtener rol y redirigir según el rol
        const userRole = this.tokenService.getRoleUser();

        let dashboardRoute = '/home/dashboard/recepcionista'; // Default

        if (userRole === 'admin') {
          dashboardRoute = '/home/dashboard/admin';
        } else if (userRole === 'veterinario') {
          dashboardRoute = '/home/dashboard/veterinario';
        } else if (userRole === 'recepcionista') {
          dashboardRoute = '/home/dashboard/recepcionista';
        }

        console.log('🚀 Redirigiendo a:', dashboardRoute);

        Swal.fire({
          icon: 'success',
          title: '¡Éxito!',
          text: 'Login exitoso',
          timer: 1500,
          showConfirmButton: false
        }).then(() => {
          this.router.navigate([dashboardRoute]);
        });
      },
      error: (error) => {
        this.isLoading = false;
        Swal.fire({
          icon: 'error',
          title: 'Error de Login',
          text: 'Credenciales inválidas'
        });
      }
    });
  }


}
