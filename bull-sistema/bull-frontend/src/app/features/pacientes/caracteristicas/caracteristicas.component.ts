import { Component, OnInit } from '@angular/core';
import { PacientesService } from '../../../services/pacientes.service';
import { listarRazaDto, TipoAnimal } from '../dto/paciente.respuestas.dto';
import { crearRazaDto } from '../dto/paciente.envio.dto';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-caracteristicas',
  templateUrl: './caracteristicas.component.html',
  styleUrls: ['./caracteristicas.component.css']
})
export class CaracteristicasComponent implements OnInit {

  // Datos principales
  animales: TipoAnimal[] = [];
  razas: listarRazaDto[] = [];
  razasFiltradas: listarRazaDto[] = [];
  
  // Formularios
  animalForm!: FormGroup;
  razaForm!: FormGroup;
  
  // Estados de carga
  loading = false;
  loadingRazas = false;
  
  // Estados de modales
  showAnimalModal = false;
  showRazaModal = false;
  
  // Estados de edición
  editingAnimal: TipoAnimal | null = null;
  editingRaza: listarRazaDto | null = null;
  
  // Animal seleccionado para mostrar sus razas
  selectedAnimal: TipoAnimal | null = null;

  constructor(
    private fb: FormBuilder,
    private pacientesService: PacientesService
  ) { }

  ngOnInit(): void {
    this.inicializarFormularios();
    this.cargarAnimales();
  }

  // ==================== INICIALIZACIÓN ====================
  
  inicializarFormularios(): void {
    this.animalForm = this.fb.group({
      nombre: ['', [Validators.required, Validators.minLength(2)]]
    });

    this.razaForm = this.fb.group({
      nombre: ['', [Validators.required, Validators.minLength(2)]],
      descripcion: ['', [Validators.required, Validators.minLength(10)]],
      animal: ['', Validators.required]
    });
  }

  // ==================== CARGA DE DATOS ====================
  
  cargarAnimales(): void {
    this.loading = true;
    this.pacientesService.listarTipoanimales().subscribe({
      next: (animales) => {
        this.animales = animales;
        this.loading = false;
      },
      error: (error) => {
        console.error('Error al cargar animales:', error);
        this.loading = false;
        Swal.fire('Error', 'No se pudieron cargar los tipos de animales', 'error');
      }
    });
  }

  cargarRazasPorAnimal(animal: TipoAnimal): void {
    this.selectedAnimal = animal;
    this.loadingRazas = true;
    
    this.pacientesService.listarRasas(animal.id).subscribe({
      next: (razas) => {
        this.razasFiltradas = razas;
        this.loadingRazas = false;
      },
      error: (error) => {
        console.error('Error al cargar razas:', error);
        this.loadingRazas = false;
        Swal.fire('Error', 'No se pudieron cargar las razas', 'error');
      }
    });
  }

  // ==================== GESTIÓN DE ANIMALES ====================
  
  abrirModalAnimal(animal?: TipoAnimal): void {
    this.editingAnimal = animal || null;
    
    if (animal) {
      // Modo edición
      this.animalForm.patchValue({
        nombre: animal.nombre
      });
    } else {
      // Modo creación
      this.animalForm.reset();
    }
    
    this.showAnimalModal = true;
  }

  cerrarModalAnimal(): void {
    this.showAnimalModal = false;
    this.editingAnimal = null;
    this.animalForm.reset();
  }

  guardarAnimal(): void {
    if (this.animalForm.valid) {
      const nombre = this.animalForm.get('nombre')?.value;
      
      if (this.editingAnimal) {
        // Actualizar animal existente
        this.pacientesService.actualizarAnimal(this.editingAnimal.id, nombre).subscribe({
          next: (response) => {
            Swal.fire('¡Éxito!', response.mensaje, 'success');
            this.cerrarModalAnimal();
            this.cargarAnimales();
            // Si estaba seleccionado, mantener la selección
            if (this.selectedAnimal && this.selectedAnimal.id === this.editingAnimal!.id) {
              this.selectedAnimal.nombre = nombre;
            }
          },
          error: (error) => {
            Swal.fire('Error', error.error?.message || 'Error al actualizar animal', 'error');
          }
        });
      } else {
        // Crear nuevo animal
        this.pacientesService.registrarAnimal(nombre).subscribe({
          next: (response) => {
            Swal.fire('¡Éxito!', response.mensaje, 'success');
            this.cerrarModalAnimal();
            this.cargarAnimales();
          },
          error: (error) => {
            Swal.fire('Error', error.error?.message || 'Error al crear animal', 'error');
          }
        });
      }
    }
  }

  // ==================== GESTIÓN DE RAZAS ====================
  
  abrirModalRaza(raza?: listarRazaDto): void {
    if (!this.selectedAnimal) {
      Swal.fire('Atención', 'Primero selecciona un tipo de animal', 'warning');
      return;
    }

    this.editingRaza = raza || null;
    
    if (raza) {
      // Modo edición
      this.razaForm.patchValue({
        nombre: raza.nombre,
        descripcion: raza.descripcion,
        animal: raza.tipoAnimal.id
      });
    } else {
      // Modo creación - preseleccionar el animal actual
      this.razaForm.reset();
      this.razaForm.patchValue({
        animal: this.selectedAnimal.id
      });
    }
    
    this.showRazaModal = true;
  }

  cerrarModalRaza(): void {
    this.showRazaModal = false;
    this.editingRaza = null;
    this.razaForm.reset();
  }

  guardarRaza(): void {
    if (this.razaForm.valid) {
      const formValue = this.razaForm.value;
      
      const razaData: crearRazaDto = {
        nombre: formValue.nombre,
        descripcion: formValue.descripcion,
        animal: Number(formValue.animal)
      };

      if (this.editingRaza) {
        // Actualizar raza existente
        this.pacientesService.actualizarRaza(this.editingRaza.id, razaData).subscribe({
          next: (response) => {
            Swal.fire('¡Éxito!', response.mensaje, 'success');
            this.cerrarModalRaza();
            if (this.selectedAnimal) {
              this.cargarRazasPorAnimal(this.selectedAnimal);
            }
          },
          error: (error) => {
            Swal.fire('Error', error.error?.message || 'Error al actualizar raza', 'error');
          }
        });
      } else {
        // Crear nueva raza
        this.pacientesService.registrarRaza(razaData).subscribe({
          next: (response) => {
            Swal.fire('¡Éxito!', response.mensaje, 'success');
            this.cerrarModalRaza();
            if (this.selectedAnimal) {
              this.cargarRazasPorAnimal(this.selectedAnimal);
            }
          },
          error: (error) => {
            Swal.fire('Error', error.error?.message || 'Error al crear raza', 'error');
          }
        });
      }
    }
  }

  // ==================== VALIDACIONES ====================
  
  hasError(form: FormGroup, field: string): boolean {
    const control = form.get(field);
    return !!(control && control.invalid && (control.dirty || control.touched));
  }

  getErrorMessage(form: FormGroup, field: string): string {
    const control = form.get(field);
    if (control?.errors) {
      if (control.errors['required']) {
        return 'Este campo es obligatorio';
      }
      if (control.errors['minlength']) {
        const minLength = control.errors['minlength'].requiredLength;
        return `Mínimo ${minLength} caracteres`;
      }
    }
    return '';
  }

  // ==================== GETTERS ====================
  
  get tituloModalAnimal(): string {
    return this.editingAnimal ? 'Editar Animal' : 'Crear Nuevo Animal';
  }

  get tituloModalRaza(): string {
    return this.editingRaza ? 'Editar Raza' : 'Crear Nueva Raza';
  }

  get totalAnimales(): number {
    return this.animales.length;
  }

  get totalRazasSeleccionadas(): number {
    return this.razasFiltradas.length;
  }
}
