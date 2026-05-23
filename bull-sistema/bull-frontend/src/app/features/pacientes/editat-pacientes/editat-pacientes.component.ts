import { Component, OnInit } from '@angular/core';
import { PacientesService } from '../../../services/pacientes.service';
import { FormBuilder, FormGroup, FormControl, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { listarPacientes, listarRazaDto, TipoAnimal } from '../dto/paciente.respuestas.dto';
import { crearPacienteDto } from '../dto/paciente.envio.dto';
import { SexoPaciente } from '../../../commom/enums/tipos.enum';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-editat-pacientes',
  templateUrl: './editat-pacientes.component.html',
  styleUrl: './editat-pacientes.component.css'
})
export class EditatPacientesComponent implements OnInit {

  private pacienteId!: number;
  public PacienteDatos!: listarPacientes;
  public pacienteForm!: FormGroup;
  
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
    private pacienteService: PacientesService) { }

  ngOnInit(): void {
    this.pacienteId = Number(this.route.snapshot.paramMap.get('id'));
    this.inicializarFormulario();
    this.cargarTiposAnimales();
    
    const navigation = this.router.getCurrentNavigation();
    const state = navigation?.extras?.state || history.state;

    if (state && state['paciente']) {
      this.PacienteDatos = state['paciente'];
      if (this.PacienteDatos) {
        this.cargarFormularioConDatos(this.PacienteDatos);
      }
    } else {
      this.cargarPacientePorId();
    }
  }

  inicializarFormulario(): void {
    this.pacienteForm = this.fb.group({
      codigo: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(5)]],
      nombre: ['', [Validators.required, Validators.minLength(2)]],
      fechaNacimiento: ['', Validators.required],
      sexo: ['', Validators.required],
      tipoAnimal: ['', Validators.required],
      razaId: ['', Validators.required],
      clienteId: ['', Validators.required]
    });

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

  cargarPacientePorId(): void {
    this.pacienteService.obtenerPaciente(this.pacienteId).subscribe({
      next: (data) => {
        this.PacienteDatos = data;
        this.cargarFormularioConDatos(this.PacienteDatos);
      },
      error: (error) => {
        console.error('Error al cargar paciente:', error);
      }
    });
  }

  cargarTiposAnimales(): void {
    this.loading = true;
    this.pacienteService.listarTipoanimales().subscribe({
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

  cargarRazas(tipoAnimalId: number, razaSeleccionada?: number): void {
    this.loadingRazas = true;
    this.razas = [];
    if (!razaSeleccionada) {
      this.pacienteForm.get('razaId')?.setValue('');
    }

    this.pacienteService.listarRasas(tipoAnimalId).subscribe({
      next: (data) => {
        this.razas = data;
        this.loadingRazas = false;
        
        // Si hay una raza seleccionada, establecerla después de cargar las razas
        if (razaSeleccionada) {
          this.pacienteForm.get('razaId')?.setValue(razaSeleccionada);
        }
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

  cargarFormularioConDatos(paciente: listarPacientes): void {
    // Formatear fecha para input date
    const fechaFormateada = paciente.fechaNacimiento ? 
      new Date(paciente.fechaNacimiento).toISOString().split('T')[0] : '';

    this.pacienteForm.patchValue({
      codigo: paciente.codigo,
      nombre: paciente.nombre,
      fechaNacimiento: fechaFormateada,
      sexo: paciente.sexo,
      tipoAnimal: paciente.animal?.tipoAnimal?.id || '',
      clienteId: paciente.dueno?.id || ''
    });

    // Si hay tipo de animal, cargar las razas y establecer la raza seleccionada
    if (paciente.animal?.tipoAnimal?.id) {
      const razaId = paciente.animal?.id;
      this.cargarRazas(paciente.animal.tipoAnimal.id, razaId);
    }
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
      if (control.errors['maxlength']) {
        const maxLength = control.errors['maxlength'].requiredLength;
        return `Máximo ${maxLength} caracteres`;
      }
    }
    return '';
  }

  actualizarPaciente(): void {
    if (this.pacienteForm.valid) {
      const formValue = this.pacienteForm.value;

      const pacienteData: crearPacienteDto = {
        codigo: formValue.codigo,
        nombre: formValue.nombre,
        fechaNacimiento: formValue.fechaNacimiento,
        sexo: formValue.sexo,
        razaId: Number(formValue.razaId),
        clienteId: Number(formValue.clienteId)
      };

      this.pacienteService.actualizarPaciente(this.pacienteId, pacienteData).subscribe({
        next: (response) => {
          Swal.fire({
            icon: 'success',
            title: 'Paciente actualizado',
            text: 'La mascota se ha actualizado con éxito.',
            showConfirmButton: true
          }).then(() => {
            this.router.navigate(['/home/paciente/listar']);
          });
        },
        error: (error) => {
          console.error('Error al actualizar paciente:', error);
          Swal.fire({
            icon: 'error',
            title: 'Error al actualizar',
            text: error.error?.message || 'Ocurrió un error al actualizar la mascota',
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
    return this.pacienteForm ? this.pacienteForm.valid : false;
  }

}
