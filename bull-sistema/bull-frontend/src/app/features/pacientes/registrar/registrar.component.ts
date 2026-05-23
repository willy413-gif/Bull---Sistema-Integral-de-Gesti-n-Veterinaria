import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { PacientesService } from '../../../services/pacientes.service';
import { listarRazaDto, TipoAnimal } from '../dto/paciente.respuestas.dto';
import { crearPacienteDto } from '../dto/paciente.envio.dto';
import { SexoPaciente } from '../../../commom/enums/tipos.enum';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-registrar',
  templateUrl: './registrar.component.html',
  styleUrls: ['./registrar.component.css']
})
export class RegistrarComponent implements OnInit {

  pacienteForm!: FormGroup;
  PacienteId!: number;
  nombreCliente?: string;

  // Datos para los selects
  tiposAnimales: TipoAnimal[] = [];
  razas: listarRazaDto[] = [];
  loading = false;
  loadingRazas = false;

  // Opciones para el select de sexo
  get sexoOptions() {
    return Object.entries(SexoPaciente).map(([key, value]) => ({
      key,
      value,
      label: value
    }));
  }

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private route: ActivatedRoute,
    private pacientesService: PacientesService
  ) { }

  ngOnInit(): void {
    const clienteIdParam = this.route.snapshot.paramMap.get('clienteId');
    if (clienteIdParam) {
      this.PacienteId = Number(clienteIdParam);
      console.log('Cliente ID obtenido del parámetro:', this.PacienteId);
    }

    this.inicializarFormulario();
    this.cargarTiposAnimales();
  }

  inicializarFormulario(): void {
    this.pacienteForm = this.fb.group({
      nombre: ['', [Validators.required, Validators.minLength(2)]],
      fechaNacimiento: ['', Validators.required],
      sexo: ['', Validators.required],
      tipoAnimal: ['', Validators.required],
      razaId: ['', Validators.required],
      clienteId: [this.PacienteId || '', Validators.required]
    });

    // Si viene clienteId como parámetro, deshabilitar el campo
    if (this.PacienteId) {
      this.pacienteForm.get('clienteId')?.disable();
      console.log('Cliente ID cargado desde parámetro:', this.PacienteId);
    }

    // Escuchar cambios en el tipo de animal para cargar las razas
    this.pacienteForm.get('tipoAnimal')?.valueChanges.subscribe(tipoAnimalId => {
      if (tipoAnimalId) {
        this.cargarRazas(tipoAnimalId);
      } else {
        this.razas = [];
        this.pacienteForm.get('razaId')?.setValue('');
      }
    });
  }

  cargarTiposAnimales(): void {
    this.loading = true;
    this.pacientesService.listarTipoanimales().subscribe({
      next: (data) => {
        this.tiposAnimales = data;
        this.loading = false;
      },
      error: (error) => {
        console.error('Error al cargar tipos de animales:', error);
        this.loading = false;
        Swal.fire({
          title: 'Error',
          text: 'No se pudieron cargar los tipos de animales',
          icon: 'error'
        });
      }
    });
  }

  cargarRazas(tipoAnimalId: number): void {
    this.loadingRazas = true;
    this.razas = [];
    this.pacienteForm.get('razaId')?.setValue('');

    this.pacientesService.listarRasas(tipoAnimalId).subscribe({
      next: (data) => {
        this.razas = data;
        this.loadingRazas = false;
      },
      error: (error) => {
        console.error('Error al cargar razas:', error);
        this.loadingRazas = false;
        Swal.fire({
          title: 'Error',
          text: 'No se pudieron cargar las razas para este tipo de animal',
          icon: 'error'
        });
      }
    });
  }

  // Método para verificar si un campo tiene errores
  hasError(field: string): boolean {
    const control = this.pacienteForm.get(field);
    return !!(control && control.invalid && (control.dirty || control.touched));
  }

  // Método para obtener el mensaje de error
  getErrorMessage(field: string): string {
    const control = this.pacienteForm.get(field);
    if (control?.errors) {
      if (control.errors['required']) {
        return 'Este campo es obligatorio';
      }
      if (control.errors['minlength']) {
        const minLength = control.errors['minlength'].requiredLength;
        return `Mínimo ${minLength} caracteres`;
      }
      if (control.errors['min']) {
        return `El valor mínimo es ${control.errors['min'].min}`;
      }
      if (control.errors['max']) {
        return `El valor máximo es ${control.errors['max'].max}`;
      }
    }
    return '';
  }

  registrarPaciente(): void {
    if (this.pacienteForm.valid || (this.pacienteForm.get('clienteId')?.disabled && this.PacienteId)) {
      // Usar getRawValue para obtener también los campos deshabilitados
      const formValue = this.pacienteForm.getRawValue();

      const pacienteData: crearPacienteDto = {
        nombre: formValue.nombre,
        fechaNacimiento: formValue.fechaNacimiento,
        sexo: formValue.sexo,
        razaId: Number(formValue.razaId),
        clienteId: Number(formValue.clienteId || this.PacienteId)
      };

      this.pacientesService.crearPaciente(pacienteData).subscribe({
        next: (response) => {
          Swal.fire({
            icon: 'success',
            title: 'Paciente registrado',
            text: 'La mascota se ha registrado con éxito.',
            showConfirmButton: true
          }).then(() => {
            this.router.navigate(['/home/paciente/listar']);
          });
        },
        error: (error) => {
          console.error('Error al registrar paciente:', error);
          Swal.fire({
            icon: 'error',
            title: 'Error al registrar',
            text: error.error?.message || 'Ocurrió un error al registrar la mascota',
          });
        }
      });
    } else {
      // Marcar todos los campos como tocados para mostrar errores
      Object.keys(this.pacienteForm.controls).forEach(key => {
        this.pacienteForm.get(key)?.markAsTouched();
      });
    }
  }

  cancelar(): void {
    this.router.navigate(['/home/paciente/listar']);
  }

  isFormValid(): boolean {
    if (!this.pacienteForm) return false;
    // Si el clienteId está deshabilitado pero tenemos un valor, validar sin ese campo
    if (this.pacienteForm.get('clienteId')?.disabled && this.PacienteId) {
      const requiredFields = ['nombre', 'fechaNacimiento', 'sexo', 'tipoAnimal', 'razaId'];
      return requiredFields.every(field => {
        const control = this.pacienteForm.get(field);
        return control && control.valid;
      });
    }

    return this.pacienteForm.valid;
  }
}
