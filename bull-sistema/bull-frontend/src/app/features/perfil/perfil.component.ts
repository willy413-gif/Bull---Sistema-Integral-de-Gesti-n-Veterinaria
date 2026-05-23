import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { PerfilService } from '../../services/perfil.service';
import { perfilDto } from './dto/perfil.respuesta.dto';
import Swal from 'sweetalert2'
import { Cargo, Sexo } from '../../commom/enums/personas.enum';


@Component({
  selector: 'app-perfil',
  templateUrl: './perfil.component.html',
  styleUrl: './perfil.component.css'
})
export class PerfilComponent implements OnInit {

  perfilForm!: FormGroup;
  datos!: perfilDto;

  // Control de edición
  isEditing = false;

  // Estados de carga
  loading = false;
  loadingData = true;
  loadError = false;

  // Enums para usar en el template
  Sexo = Sexo;
  Cargo = Cargo;

  // Obtener las opciones del enum como array
  get sexoOptions() {
    return Object.entries(this.Sexo).map(([key, value]) => ({
      key,
      value,
      label: key === 'HOMBRE' ? 'Masculino' :
             key === 'FEMENINO' ? 'Femenino' :
             key === 'OTRO' ? 'Otro' : key
    }));
  }

  get cargoOptions() {
    return Object.entries(this.Cargo).map(([key, value]) => ({
      key,
      value,
      label: key === 'GERENTE' ? 'Gerente' :
             key === 'RECEPCIONISTA' ? 'Recepcionista' : key
    }));
  }

  constructor(
    private fb: FormBuilder,
    private perfilService: PerfilService
  ) {}

  ngOnInit(): void {
    this.initializeForm();
    this.cargarPerfil();
  }

  initializeForm(): void {
    this.perfilForm = this.fb.group({
      nombre: ['', [Validators.required, Validators.minLength(2)]],
      apellido: ['', [Validators.required, Validators.minLength(2)]],
      dni: ['', [Validators.required, Validators.pattern(/^\d{8}$/)]],
      fechaNacimiento: ['', [Validators.required]],
      telefono: ['', [Validators.required, Validators.pattern(/^\+?[\d\s-]{9,}$/)]],
      sexo: ['', [Validators.required]],
      cargo: [{ value: '', disabled: true }], // Solo lectura - no editable
      salario: [{ value: '', disabled: true }] // Solo lectura
    });
  }

  // Cargar datos de perfil
  async cargarPerfil(): Promise<void> {
    this.loadingData = true;
      this.perfilService.getPerfil().subscribe({
        next: (data: perfilDto) => {
          this.datos = data;
          this.poblarFormulario(data);
          this.loadingData = false;
        },
        error: (error: any) => {
          console.error('Error al cargar perfil:', error);
          this.showErrorMessage(error);
          this.loadingData = false;
          this.loadError = true;
        }
      });
  }
  // Guardar cambios
  async saveChanges(): Promise<void> {
    if (this.perfilForm.valid) {

       this.loading = true;
       this.perfilService.actualizarPerfil(this.perfilForm.value).subscribe({
          next: (data: perfilDto) => {
            this.datos = data;
            this.poblarFormulario(data);
            this.showSuccessMessage('Perfil actualizado correctamente');
            this.loading = false;
            this.isEditing = false;
            this.perfilForm.disable();
          },
          error: (error: any) => {
            this.showErrorMessage(error);
            this.loading = false;
            this.isEditing = false;
            this.perfilForm.disable();
            this.cargarPerfil();
          }
        });

    }
  }
  // Reintentar carga de datos
  retryLoad(): void {
    this.loadError = false;
    this.cargarPerfil();
  }
  // Poblar formulario con datos
  poblarFormulario(data: perfilDto): void {
    this.perfilForm.patchValue({
      nombre: data.nombre,
      apellido: data.apellido,
      dni: data.dni,
      fechaNacimiento: data.fechaNacimiento,
      telefono: data.telefono,
      sexo: data.sexo,
      cargo: data.cargo,
      salario: data.salario
    });

    // Deshabilitar formulario por defecto (modo readonly)
    this.perfilForm.disable();
  }
  // Toggle modo edición
  toggleEdit(): void {
    if (this.isEditing) {
      // Guardar cambios
      this.saveChanges();
    } else {
      // Activar modo edición
      this.isEditing = true;
      // Habilitar el formulario (excepto salario y cargo que siempre están deshabilitados)
      this.perfilForm.enable();
      this.perfilForm.get('salario')?.disable();
      this.perfilForm.get('cargo')?.disable();
    }
  }
  // Marcar todos los campos del formulario como tocados para mostrar errores
  markFormGroupTouched(formGroup: FormGroup): void {
    Object.keys(formGroup.controls).forEach(field => {
      const control = formGroup.get(field);
      control?.markAsTouched({ onlySelf: true });
    });
  }
  // Cancelar edición
  cancelEdit(): void {
    this.isEditing = false;
    this.perfilForm.disable();
    // Recargar datos originales
    if (this.datos) {
      this.poblarFormulario(this.datos);
    }
  }
  // Verificar si un campo tiene errores
  hasError(fieldName: string): boolean {
    const field = this.perfilForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }
  // Obtener mensaje de error para un campo
  getErrorMessage(fieldName: string): string {
    const field = this.perfilForm.get(fieldName);
    if (field && field.errors) {
      if (field.errors['required']) return 'Este campo es obligatorio';
      if (field.errors['email']) return 'Ingrese un email válido';
      if (field.errors['minlength']) return `Mínimo ${field.errors['minlength'].requiredLength} caracteres`;
      if (field.errors['pattern']) {
        if (fieldName === 'dni') return 'Ingrese un DNI válido (8 dígitos)';
        if (fieldName === 'telefono') return 'Ingrese un teléfono válido';
      }
    }
    return '';
  }
  // Obtener datos para mostrar en el header (modo readonly)
  get displayData() {
    if (!this.perfilForm || !this.datos) {
      return {
        nombre: '',
        apellido: '',
        cargo: '',
        user: ''
      };
    }

    return {
      nombre: this.perfilForm.get('nombre')?.value || this.datos.nombre || '',
      apellido: this.perfilForm.get('apellido')?.value || this.datos.apellido || '',
      cargo: this.perfilForm.get('cargo')?.value || this.datos.cargo || '',
      user: this.datos?.user || ''
    };
  }

  // Cambiar foto de perfil
  changePhoto(): void {
    console.log('Cambiar foto de perfil');
    this.showInfoMessage('Funcionalidad de cambio de foto próximamente');
  }

  // Mensajes de notificación con SweetAlert2
  showSuccessMessage(message: string): void {
    Swal.fire({
      icon: 'success',
      title: '¡Éxito!',
      text: message,
      timer: 3000,
      timerProgressBar: true,
      showConfirmButton: false,
      toast: true,
      position: 'top-end'
    });
  }
  // Mostrar mensaje de error
  showErrorMessage(error: any) {
    const statusCode = error.error?.statusCode;
    const message = error.error?.message;
    Swal.fire({
      icon: 'error',
      title: `${statusCode}`,
      text: `${message}`,
      confirmButtonText: 'Entendido',
      confirmButtonColor: '#d33'
    });
  }
  // Mensaje informativo genérico
  showInfoMessage(message: string): void {
    Swal.fire({
      icon: 'info',
      title: 'Información',
      text: message,
      confirmButtonText: 'OK',
      confirmButtonColor: '#3085d6'
    });
  }

}