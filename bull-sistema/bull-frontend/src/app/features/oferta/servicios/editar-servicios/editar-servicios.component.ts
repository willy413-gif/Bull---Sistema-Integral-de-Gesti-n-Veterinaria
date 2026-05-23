import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ServiciosService } from '../../../../services/servicios.service';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ListarServicoDto } from '../../dto/oferta.repuesta.dto';
import { TipoServicio } from '../../../../commom/enums/tipos.enum';
import { estadoServicio } from '../../../../commom/enums/estados.enum';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-editar-servicios',
  templateUrl: './editar-servicios.component.html',
  styleUrl: './editar-servicios.component.css'
})
export class EditarServiciosComponent implements OnInit {
  
  servicioForm!: FormGroup;
  servicioId!: number;
  servicioData: ListarServicoDto | null = null;
  loading = false;

  // Opciones para los selects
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
    private route: ActivatedRoute,
    private router: Router,
    private servicioService: ServiciosService
  ) {}

  ngOnInit(): void {
    this.initializarFormulario();
    this.cargarDatosServicio();
  }

  initializarFormulario(): void {
    this.servicioForm = this.fb.group({
      codigo: ['', [
        Validators.required,
        Validators.minLength(1),
        Validators.maxLength(5),
        Validators.pattern('^[A-Za-z0-9-]+$')
      ]],
      nombre: ['', [
        Validators.required,
        Validators.minLength(3),
        Validators.maxLength(150)
      ]],
      descripcion: ['', [
        Validators.required,
        Validators.minLength(10),
        Validators.maxLength(500)
      ]],
      precio: ['', [
        Validators.required,
        Validators.min(0.01),
        Validators.pattern('^[0-9]+(\\.[0-9]{1,2})?$')
      ]],
      estado: ['', Validators.required],
      tipo: ['', Validators.required]
    });
  }

  cargarDatosServicio(): void {
    this.servicioId = Number(this.route.snapshot.paramMap.get('id'));
    
    // Verificar si tenemos datos del state navigation
    const navigation = this.router.getCurrentNavigation();
    const state = navigation?.extras?.state || history.state;

    if (state && state['servicio']) {
      this.servicioData = state['servicio'];
      if (this.servicioData) {
        this.cargarFormularioConDatos(this.servicioData);
      }
    } else {
      this.cargarServicioPorId();
    }
  }

  cargarServicioPorId(): void {
    this.loading = true;
    this.servicioService.obtenerServicioPorId(this.servicioId).subscribe({
      next: (servicio: ListarServicoDto) => {
        this.servicioData = servicio;
        this.cargarFormularioConDatos(servicio);
        this.loading = false;
      },
      error: (error: any) => {
        console.error('Error al cargar servicio:', error);
        this.loading = false;
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: 'No se pudo cargar la información del servicio'
        }).then(() => {
          this.router.navigate(['/home/servicios/listarServicios']);
        });
      }
    });
  }

  cargarFormularioConDatos(servicio: ListarServicoDto): void {
    this.servicioForm.patchValue({
      codigo: servicio.codigo,
      nombre: servicio.nombre,
      descripcion: servicio.descripcion,
      precio: servicio.precio,
      estado: servicio.estado,
      tipo: servicio.tipo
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

  // Método para actualizar el servicio
  actualizarServicio(): void {
    if (this.servicioForm.valid && this.servicioData) {
      this.loading = true;

      const datosActualizados = {
        ...this.servicioForm.value,
        precio: parseFloat(this.servicioForm.value.precio)
      };

      this.servicioService.actualizarServicio(this.servicioId, datosActualizados).subscribe({
        next: (response: any) => {
          this.loading = false;
          Swal.fire({
            icon: 'success',
            title: 'Éxito',
            text: 'Servicio actualizado correctamente',
            timer: 2000,
            showConfirmButton: false
          }).then(() => {
            this.router.navigate(['/home/servicios/listarServicios']);
          });
        },
        error: (error: any) => {
          this.loading = false;
          console.error('Error al actualizar servicio:', error);
          Swal.fire({
            icon: 'error',
            title: 'Error',
            text: error.error?.message || 'No se pudo actualizar el servicio'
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

  cancelar(): void {
    if (this.servicioForm.dirty) {
      Swal.fire({
        title: '¿Descartar cambios?',
        text: 'Los datos modificados se perderán si continúas.',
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
