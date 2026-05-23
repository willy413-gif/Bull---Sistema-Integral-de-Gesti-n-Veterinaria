import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { EmpleadosService } from '../../../services/empleados.service';
import { ReniecService } from '../../../services/reniec.service';
import { Router } from '@angular/router';
import { CrearEmpleadoDto } from '../dto/empledo.evios.dto';
import { estadoEmpleado } from '../../../commom/enums/estados.enum';
import { Cargo, Sexo } from '../../../commom/enums/personas.enum';
import Swal from 'sweetalert2'

@Component({
  selector: 'app-registrar-empleado',
  templateUrl: './registrar-empleado.component.html',
  styleUrls: ['./registrar-empleado.component.css']
})
export class RegistrarEmpleadoComponent implements OnInit {
  public empleadoForm!: FormGroup;

  // Estados de carga
  loading = false;
  consultandoDni = false;
  nombreAutoLlenado = false;

  // Enums para usar en el template
  Sexo = Sexo;
  Cargo = Cargo;
  EstadoEmpleado = estadoEmpleado;

  // Opciones para los selects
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

  get estadoOptions() {
    return Object.entries(this.EstadoEmpleado).map(([key, value]) => ({
      key,
      value,
      label: key === 'ACTIVO' ? 'Activo' :
             key === 'VACACIONES' ? 'En Vacaciones' :
             key === 'CESADO' ? 'Cesado' : key
    }));
  }

  constructor(
    private fb: FormBuilder,
    private empleadosService: EmpleadosService,
    private reniecService: ReniecService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.inicializarFormulario();
  }

  inicializarFormulario(): void {
    this.empleadoForm = this.fb.group({
      nombre: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(50)]],
      apellido: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(50)]],
      dni: ['', [Validators.required, Validators.minLength(8), Validators.maxLength(8), Validators.pattern(/^\d{8}$/)]],
      sexo: ['', [Validators.required]],
      telefono: ['', [Validators.required, Validators.minLength(9), Validators.maxLength(15), Validators.pattern(/^(\+?51)?[9]\d{8}$/)]],
      cargo: ['', [Validators.required]],
      fechaNacimiento: ['', [Validators.required]],
      salario: ['', [Validators.required, Validators.min(1), Validators.pattern(/^\d+(\.\d{1,2})?$/)]],
      estado: [estadoEmpleado.ACTIVO, [Validators.required]],
    });

    // Escuchar cambios en el DNI para consulta automática
    this.empleadoForm.get('dni')?.valueChanges.subscribe(dni => {
      if (dni && /^\d{8}$/.test(dni) && !this.consultandoDni) {
        this.consultarDniAutomatico(dni);
      } else {
        // Si se cambia el DNI, resetear el estado
        this.nombreAutoLlenado = false;
      }
    });

    // Escuchar cambios en el campo nombre para detectar edición manual
    this.empleadoForm.get('nombre')?.valueChanges.subscribe(() => {
      if (!this.consultandoDni) {
        this.nombreAutoLlenado = false;
      }
    });

    // Escuchar cambios en el campo apellido para detectar edición manual
    this.empleadoForm.get('apellido')?.valueChanges.subscribe(() => {
      if (!this.consultandoDni) {
        this.nombreAutoLlenado = false;
      }
    });
  }

  // Método para obtener placeholder dinámico del DNI
  getPlaceholderDni(): string {
    return 'Ej: 12345678 (se consulta automáticamente)';
  }

  // Método para obtener placeholder de nombres
  getPlaceholderNombre(): string {
    if (this.nombreAutoLlenado) {
      return 'Nombres obtenidos automáticamente';
    }
    return 'Ingrese los nombres';
  }

  // Método para obtener placeholder de apellidos
  getPlaceholderApellido(): string {
    if (this.nombreAutoLlenado) {
      return 'Apellidos obtenidos automáticamente';
    }
    return 'Ingrese los apellidos';
  }

  // Método para consultar DNI automáticamente
  consultarDniAutomatico(dni: string) {
    this.consultandoDni = true;
    
    this.reniecService.consultarDni(dni).subscribe({
      next: (response) => {
        this.consultandoDni = false;
        
        if (response.success && response.data) {
          // Llenar automáticamente los campos
          this.empleadoForm.patchValue({
            nombre: response.data.nombres,
            apellido: `${response.data.apellido_paterno} ${response.data.apellido_materno}`.trim()
          });
          
          this.nombreAutoLlenado = true;
          
          // Mostrar mensaje de éxito
          Swal.fire({
            icon: 'success',
            title: 'DNI encontrado',
            text: 'Los datos del empleado han sido cargados automáticamente.',
            timer: 2000,
            showConfirmButton: false,
            toast: true,
            position: 'top-end'
          });
        } else {
          this.mostrarErrorConsultaDni('DNI no encontrado en RENIEC');
        }
      },
      error: (error) => {
        this.consultandoDni = false;
        this.mostrarErrorConsultaDni(error.error?.message || 'Error al consultar DNI');
      }
    });
  }

  // Método para mostrar errores de consulta DNI
  private mostrarErrorConsultaDni(mensaje: string) {
    Swal.fire({
      icon: 'warning',
      title: 'Error de consulta',
      text: mensaje,
      timer: 3000,
      showConfirmButton: false,
      toast: true,
      position: 'top-end'
    });
  }

  // Método para obtener errores de validación
  getErrorMessage(fieldName: string): string {
    const field = this.empleadoForm.get(fieldName);
    if (field?.errors && field.touched) {
      if (field.errors['required']) return `${fieldName} es requerido`;
      if (field.errors['minlength']) return `${fieldName} debe tener al menos ${field.errors['minlength'].requiredLength} caracteres`;
      if (field.errors['maxlength']) return `${fieldName} debe tener máximo ${field.errors['maxlength'].requiredLength} caracteres`;
      if (field.errors['pattern']) return `${fieldName} tiene un formato inválido`;
      if (field.errors['min']) return `${fieldName} debe ser mayor a ${field.errors['min'].min}`;
    }
    return '';
  }

  // Método para verificar si un campo tiene errores
  hasError(fieldName: string): boolean {
    const field = this.empleadoForm.get(fieldName);
    return !!(field?.errors && field.touched);
  }

  // Método para cancelar y volver
  cancelar(): void {
    this.router.navigate(['/home/personal/listarEmpleados']);
  }

  registrarEmpleado(): void {
    if (this.empleadoForm.invalid) {
      this.empleadoForm.markAllAsTouched();
      return;
    }

    this.loading = true;
    const formValues = this.empleadoForm.value;

    // Preparar los datos - la fecha se enviará como string ISO
    const empleadoData: CrearEmpleadoDto = {
      ...formValues,
      fechaNacimiento: formValues.fechaNacimiento // Se mantiene como string ISO
    };

    this.empleadosService.registrarEmpleados(empleadoData).subscribe({
      next: (response: any) => {
        this.loading = false;
        Swal.fire({
          icon: 'success',
          title: 'Empleado registrado',
          text: 'El empleado ha sido registrado exitosamente',
          timer: 2000,
          showConfirmButton: false
        }).then(() => {
          this.router.navigate(['/home/personal/listarEmpleados']);
        });
      },
      error: (error) => {
        this.loading = false;
        Swal.fire({
          icon: 'error',
          title: 'Error al registrar empleado',
          text: error?.error?.message || 'Error en la respuesta del servidor',
        });
      }
    });
  }

}
