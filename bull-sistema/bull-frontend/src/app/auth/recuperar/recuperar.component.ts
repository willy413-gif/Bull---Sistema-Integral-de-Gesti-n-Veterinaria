import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { Router } from '@angular/router';
import Swal from 'sweetalert2'

@Component({
  selector: 'app-recuperar',
  templateUrl: './recuperar.component.html',
  styleUrls: ['./recuperar.component.css']
})
export class RecuperarComponent implements OnInit {
  public recoveryForm!: FormGroup;
  public currentStep: number = 1;
  public isLoading: boolean = false;

  constructor(
    private fb: FormBuilder,
    private authservice: AuthService,
    private router: Router
  ) { }

  ngOnInit(): void {
    this.recoveryForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      codigo: ['', [Validators.required, Validators.minLength(6), Validators.maxLength(6), Validators.pattern('^[0-9]+$')]],
      newPassword: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', [Validators.required, Validators.minLength(6)]]
    });
  }

  enviarCodigo(): void {
    if (this.isLoading) return;
    let email= this.recoveryForm.value.email;
    if(this.recoveryForm.get('email')?.invalid){
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text:  'Por favor completa todos los campos requeridos'
        });
        return;
    }
    this.isLoading = true;
    this.authservice.codigoRecuperacion(email).subscribe({
      next: (response) => {
        this.isLoading = false;
        console.log('Código enviado:', response);
        Swal.fire({
          icon: 'success',
          title: 'Código Enviado',
          text: 'Revisa tu correo electrónico: ' + email,
          timer: 2000,
          showConfirmButton: false
        });
        this.nextStep();
      },
      error: (error) => {
        this.isLoading = false;
        console.error('Error:', error);
        Swal.fire({
          icon: 'error',
          title: 'Error de Recuperación',
          text: error.error?.message || 'No se pudo enviar el código de recuperación'
        });
      }
    });
  }

  cambiarPassword(): void {
    if (this.isLoading) return;

    if (this.recoveryForm.get('newPassword')?.invalid || this.recoveryForm.get('confirmPassword')?.invalid) {
      this.recoveryForm.get('newPassword')?.markAsTouched();
      this.recoveryForm.get('confirmPassword')?.markAsTouched();
      return;
    }
    const codigo = this.recoveryForm.get('codigo')?.value;
    const newPassword = this.recoveryForm.get('newPassword')?.value;
    const confirmPassword = this.recoveryForm.get('confirmPassword')?.value;

    this.isLoading = true;
    this.authservice.resetPassword(newPassword, codigo).subscribe({
      next: (response) => {
        this.isLoading = false;
        Swal.fire({
          icon: 'success',
          title: 'Contraseña Cambiada',
          text: 'Tu contraseña ha sido actualizada exitosamente',
          timer: 2000,
          showConfirmButton: true
        });
        setTimeout(() => {
          this.router.navigate(['/auth']);
        }, 2000);
      },
      error: (error) => {
        this.isLoading = false;
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: error.error?.message || 'No se pudo cambiar la contraseña'
        });
      }
    });
  }

  nextStep(): void {
    if (this.currentStep < 3) {
      this.currentStep++;
    }
  }

  prevStep(): void {
    if (this.currentStep > 1) {
      this.currentStep--;
    }
  }

  getProgressWidth(): string {
    switch(this.currentStep) {
      case 1: return '0%';
      case 2: return '50%';
      case 3: return '100%';
      default: return '0%';
    }
  }

  passwordMismatch(): boolean {
  const newPassword = this.recoveryForm.get('newPassword')?.value;
  const confirmPassword = this.recoveryForm.get('confirmPassword')?.value;
  return newPassword !== confirmPassword && confirmPassword !== '';
  }
}
