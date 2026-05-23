import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { EmpleadosService } from '../../../services/empleados.service';
import { ActivatedRoute, Router } from '@angular/router';
import { CrearEmpleadoDto } from '../dto/empledo.evios.dto';
import { ListarEmpleadoDto } from '../dto/empleado.repuestas.dto';
import { estadoEmpleado } from '../../../commom/enums/estados.enum';
import { Cargo, Sexo } from '../../../commom/enums/personas.enum';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-modificar-empleado',
  templateUrl: './modificar-empleado.component.html',
  styleUrls: ['./modificar-empleado.component.css']
})
export class ModificarEmpleadoComponent implements OnInit {
  public empleadoForm!: FormGroup;
  public empleadoId!: number;
  public loading = false;
  public empleadoData: ListarEmpleadoDto | null = null;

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
    private route: ActivatedRoute,
    private router: Router
  ) { }

  ngOnInit(): void {
    this.empleadoId = this.route.snapshot.params['id'];
    this.inicializarFormulario();

    // Intentar obtener los datos del estado de navegación
    const navigation = this.router.getCurrentNavigation();
    const state = navigation?.extras?.state || history.state;

    if (state && state['empleado']) {
      this.empleadoData = state['empleado'] as ListarEmpleadoDto;
      this.llenarFormulario(this.empleadoData);
    } else {
      // Si no hay datos en el estado, mostrar error y redirigir
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'No se pudieron cargar los datos del empleado. Por favor, selecciona el empleado desde la lista.'
      }).then(() => {
        this.router.navigate(['/home/personal/listarEmpleados']);
      });
    }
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
      estado: ['', [Validators.required]],
    });
  }

  llenarFormulario(empleado: ListarEmpleadoDto): void {
    try {
      // Convertir la fecha al formato yyyy-MM-dd para el input date
      let fechaFormateada = '';
      if (empleado.fechaNacimiento) {
        if (empleado.fechaNacimiento instanceof Date) {
          fechaFormateada = empleado.fechaNacimiento.toISOString().split('T')[0];
        } else {
          // Si es string, intentar parsearlo
          const fecha = new Date(empleado.fechaNacimiento);
          if (!isNaN(fecha.getTime())) {
            fechaFormateada = fecha.toISOString().split('T')[0];
          }
        }
      }

      this.empleadoForm.patchValue({
        nombre: empleado.nombre || '',
        apellido: empleado.apellido || '',
        dni: empleado.dni || '',
        sexo: empleado.sexo || '',
        telefono: empleado.telefono || '',
        cargo: empleado.cargo || '',
        fechaNacimiento: fechaFormateada,
        salario: empleado.salario || 0,
        estado: empleado.estado || ''
      });

      console.log('Formulario llenado con datos del empleado:', empleado);
    } catch (error) {
      console.error('Error al llenar el formulario:', error);
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Error al cargar los datos del empleado en el formulario'
      });
    }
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

  actualizarEmpleado(): void {
    if (this.empleadoForm.invalid) {
      this.empleadoForm.markAllAsTouched();
      return;
    }

    this.loading = true;
    const formValues = this.empleadoForm.value;

    // Preparar los datos - la fecha se enviará como string ISO
    const empleadoData: Partial<CrearEmpleadoDto> = {
      ...formValues,
      fechaNacimiento: formValues.fechaNacimiento // Se mantiene como string ISO
    };

    this.empleadosService.actualizarEmpleado(this.empleadoId, empleadoData).subscribe({
      next: (response) => {
        this.loading = false;
        Swal.fire({
          icon: 'success',
          title: 'Empleado actualizado',
          text: response.message || 'El empleado ha sido actualizado exitosamente',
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
          title: 'Error al actualizar empleado',
          text: error?.error?.message || 'Error en la respuesta del servidor',
        });
      }
    });
  }
}
