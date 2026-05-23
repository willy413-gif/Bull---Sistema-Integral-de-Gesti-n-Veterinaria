import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ServiciosService } from '../../../../services/servicios.service';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { TipoServicio } from '../../../../commom/enums/tipos.enum';
import { estadoServicio } from '../../../../commom/enums/estados.enum';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-registrar-servicios',
  templateUrl: './registrar-servicios.component.html',
  styleUrls: ['./registrar-servicios.component.css']
})
export class RegistrarServiciosComponent implements OnInit {

  public servicioForm!: FormGroup;
  public loading = false;

  get estadosDisponibles() {
    return Object.values(estadoServicio).map(estado => ({
      value: estado,
      label: estado.charAt(0).toUpperCase() + estado.slice(1).toLowerCase()
    }));
  }

  get tiposDisponibles() {
    return Object.values(TipoServicio).map(tipo => ({
      value: tipo,
      label: tipo === TipoServicio.CLINICO ? 'Clínico' :
             tipo === TipoServicio.ESTETICO ? 'Estético' :
             tipo === TipoServicio.ALQUILER ? 'Alquiler' : tipo
    }));
  }

  constructor(
    private fb: FormBuilder,
    private servicioService: ServiciosService,
    private router: Router
  ) { }

  ngOnInit(): void {
    this.initializarFormulario();
  }

  initializarFormulario() {
    this.servicioForm = this.fb.group({
      nombre: ['', [
        Validators.required,
        Validators.minLength(3),
        Validators.maxLength(100)
      ]],
      descripcion: ['', [
        Validators.required,
        Validators.minLength(10),
        Validators.maxLength(200)
      ]],
      precio: ['', [
        Validators.required,
        Validators.min(0.01),
        Validators.pattern('^[0-9]+(\\.[0-9]{1,2})?$')
      ]],
      estado: [estadoServicio.ACTIVO, Validators.required],
      tipo: ['', Validators.required]
    });
  }

  // Método para verificar si un campo tiene errores
  hasError(field: string): boolean {
    const control = this.servicioForm.get(field);
    return !!(control && control.invalid && (control.dirty || control.touched));
  }

  // Método para obtener el mensaje de error
  getErrorMessage(field: string): string {
    const control = this.servicioForm.get(field);
    if (control?.errors) {
      if (control.errors['required']) {
        return 'Este campo es obligatorio';
      }
      if (control.errors['minlength']) {
        const requiredLength = control.errors['minlength'].requiredLength;
        return `Mínimo ${requiredLength} caracteres`;
      }
      if (control.errors['maxlength']) {
        const requiredLength = control.errors['maxlength'].requiredLength;
        return `Máximo ${requiredLength} caracteres`;
      }
      if (control.errors['pattern']) {
        if (field === 'codigo') {
          return 'Solo letras mayúsculas, números y guiones';
        }
        if (field === 'precio') {
          return 'Formato de precio inválido (ej: 10.50)';
        }
      }
      if (control.errors['min']) {
        return `El valor mínimo es ${control.errors['min'].min}`;
      }
    }
    return '';
  }

  // Método para registrar el servicio
  registrarServicio() {
    if (this.servicioForm.valid) {
      this.loading = true;

      const servicioData = {
        ...this.servicioForm.value,
        precio: parseFloat(this.servicioForm.value.precio)
      };

      this.servicioService.registrarServicio(servicioData).subscribe({
        next: (response) => {
          this.loading = false;
          Swal.fire({
            icon: 'success',
            title: 'Servicio registrado',
            text: 'El servicio se ha registrado con éxito.',
            confirmButtonText: 'Aceptar'
          }).then(() => {
            // Redirigir a la lista de servicios
            this.router.navigate(['/home/servicios/listarServicios']);
          });
        },
        error: (error) => {
          this.loading = false;
          console.error('Error al registrar servicio:', error);
          Swal.fire({
            icon: 'error',
            title: 'Error al registrar servicio',
            text: error.error?.message || 'Error desconocido',
            confirmButtonText: 'Aceptar'
          });
        }
      });
    } else {
      // Marcar todos los campos como tocados para mostrar errores
      Object.keys(this.servicioForm.controls).forEach(key => {
        this.servicioForm.get(key)?.markAsTouched();
      });

      Swal.fire({
        icon: 'warning',
        title: 'Formulario incompleto',
        text: 'Por favor, completa todos los campos requeridos.',
        confirmButtonText: 'Aceptar'
      });
    }
  }

  // Método para cancelar y volver
  cancelar() {
    if (this.servicioForm.dirty) {
      Swal.fire({
        title: '¿Descartar cambios?',
        text: 'Los datos ingresados se perderán si continúas.',
        icon: 'question',
        showCancelButton: true,
        confirmButtonColor: '#dc3545',
        cancelButtonColor: '#6c757d',
        confirmButtonText: 'Sí, descartar',
        cancelButtonText: 'Continuar editando'
      }).then((result) => {
        if (result.isConfirmed) {
          this.router.navigate(['/home/servicios/listarServicios']);
        }
      });
    } else {
      this.router.navigate(['/home/servicios/listarServicios']);
    }
  }
}
