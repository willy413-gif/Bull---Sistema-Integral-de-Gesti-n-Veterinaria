import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { Router } from '@angular/router';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-verificacion',
  templateUrl: './verificacion.component.html',
  styleUrl: './verificacion.component.css'
})
export class VerificacionComponent implements OnInit {
  public formVerificacion !: FormGroup;
  public currentStep: number = 1;
  public isLoading: boolean = false;


  constructor(
    private  fb: FormBuilder,
    private authservice: AuthService,
    private router: Router
  ) { }

  ngOnInit(): void {
    this.formVerificacion = this.fb.group({
      codigo: ['', [Validators.required, Validators.minLength(6), Validators.maxLength(6), Validators.pattern('^[0-9]+$')]],
      Password: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', [Validators.required, Validators.minLength(6)]]
    });
  }

  registrarseSistema(){
    if(this.isLoading) return;
    if (this.formVerificacion.get('Password')?.invalid || this.formVerificacion.get('confirmPassword')?.invalid) {
      this.formVerificacion.get('Password')?.markAsTouched();
      this.formVerificacion.get('confirmPassword')?.markAsTouched();
      return;
    }
    let codigo= this.formVerificacion.value.codigo;
    let Password= this.formVerificacion.value.Password;
    this.isLoading = true;

    this.authservice.registrarUsuario(codigo, Password).subscribe({
      next: (response) => {
        this.isLoading = false;
        Swal.fire({
          icon: 'success',
          title: 'Éxito',
          text: 'Usuario registrado correctamente',
          timer: 2000,
          showConfirmButton: true
        });
        this.router.navigate(['/login']);
      },
      error: (error) => {
        this.isLoading = false;
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: error.message,
          showConfirmButton: true
        });
      }
    });
  }

  getProgressWidth(): string {
    switch(this.currentStep) {
      case 1: return '0%';
      case 2: return '100%';
      default: return '0%';
    }
  }

  nextStep(): void {
    if (this.currentStep < 2) {
      this.currentStep++;
    }
  }

  prevStep(): void {
    if (this.currentStep > 1) {
      this.currentStep--;
    }
  }

  passwordMismatch(): boolean {
  const Password = this.formVerificacion.get('Password')?.value;
  const confirmPassword = this.formVerificacion.get('confirmPassword')?.value;
  return Password !== confirmPassword && confirmPassword !== '';
  }

}
