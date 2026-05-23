import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ServiciosExternosService } from '../../../services/servicios-externos.service';
import { ListarServicosExternosDto, CrearServiciosExternosDto } from '../dto/repuesta.serviciosExterno.dto';
import { Router } from '@angular/router';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-listar-servicios-externos',
  templateUrl: './listar-servicios-externos.component.html',
  styleUrl: './listar-servicios-externos.component.css'
})
export class ListarServiciosExternosComponent implements OnInit {

  // Datos
  serviciosExternos: ListarServicosExternosDto[] = [];
  serviciosFiltrados: ListarServicosExternosDto[] = [];

  // Estados
  loading = false;
  searchTerm = '';

  // Modal
  showModal = false;
  modalLoading = false;
  servicioForm!: FormGroup;
  
  // Modal Editar
  showEditModal = false;
  editModalLoading = false;
  servicioEditForm!: FormGroup;
  servicioSeleccionado: ListarServicosExternosDto | null = null;

  // Paginación simple
  currentPage = 1;
  itemsPerPage = 10;

  constructor(
    private router: Router,
    private fb: FormBuilder,
    private serviciosExternosService: ServiciosExternosService
  ) { }

  ngOnInit(): void {
    this.initializeForm();
    this.cargarServiciosExternos();
  }

  initializeForm(): void {
    this.servicioForm = this.fb.group({
      nombre: ['', [Validators.required, Validators.minLength(3)]],
      descripcion: ['', [Validators.required, Validators.minLength(10)]]
    });

    this.servicioEditForm = this.fb.group({
      nombre: ['', [Validators.required, Validators.minLength(3)]],
      descripcion: ['', [Validators.required, Validators.minLength(10)]]
    });
  }

  async cargarServiciosExternos(): Promise<void> {
    this.loading = true;
    try {
      this.serviciosExternosService.listarServiciosExternos().subscribe({
        next: (data) => {
          this.serviciosExternos = data;
          this.aplicarFiltros();
          this.loading = false;
        },
        error: (error) => {
          console.error('Error al cargar servicios externos:', error);
          this.loading = false;
          Swal.fire({
            icon: 'error',
            title: 'Error',
            text: 'No se pudieron cargar los servicios externos.'
          });
        }
      });
    } catch (error) {
      console.error('Error al cargar servicios externos:', error);
      this.loading = false;
    }
  }

  aplicarFiltros(): void {
    let resultado = [...this.serviciosExternos];

    // Filtrar por búsqueda
    if (this.searchTerm.trim()) {
      const term = this.searchTerm.toLowerCase().trim();
      resultado = resultado.filter(servicio =>
        servicio.nombre.toLowerCase().includes(term) ||
        servicio.descripcion.toLowerCase().includes(term) ||
        servicio.id.toString().includes(term)
      );
    }

    this.serviciosFiltrados = resultado;
  }

  onSearchChange(): void {
    this.aplicarFiltros();
  }

  // Métodos de acciones
  nuevoServicioExterno(): void {
    this.openModal();
  }

  // Métodos de Modal
  openModal(): void {
    this.showModal = true;
    this.servicioForm.reset();
  }

  closeModal(): void {
    this.showModal = false;
    this.servicioForm.reset();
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
    }
    return '';
  }

  // Crear servicio externo
  crearServicioExterno(): void {
    if (this.servicioForm.valid) {
      this.modalLoading = true;

      const servicioData: CrearServiciosExternosDto = {
        nombre: this.servicioForm.get('nombre')?.value,
        descripcion: this.servicioForm.get('descripcion')?.value
      };

      this.serviciosExternosService.registrarServicioExterno(servicioData).subscribe({
        next: (response) => {
          this.modalLoading = false;
          Swal.fire({
            icon: 'success',
            title: 'Éxito',
            text: 'Servicio externo creado correctamente',
            timer: 2000,
            showConfirmButton: false
          });
          this.closeModal();
          this.cargarServiciosExternos(); // Recargar la lista
        },
        error: (error) => {
          this.modalLoading = false;
          console.error('Error al crear servicio externo:', error);
          Swal.fire({
            icon: 'error',
            title: 'Error',
            text: error.error?.message || 'No se pudo crear el servicio externo'
          });
        }
      });
    } else {
      // Marcar todos los campos como tocados para mostrar errores
      Object.keys(this.servicioForm.controls).forEach(key => {
        this.servicioForm.get(key)?.markAsTouched();
      });
    }
  }

  editarServicioExterno(servicio: ListarServicosExternosDto): void {
    this.openEditModal(servicio);
  }

  // Métodos de Modal Editar
  openEditModal(servicio: ListarServicosExternosDto): void {
    this.servicioSeleccionado = servicio;
    this.showEditModal = true;
    this.servicioEditForm.patchValue({
      nombre: servicio.nombre,
      descripcion: servicio.descripcion
    });
  }

  closeEditModal(): void {
    this.showEditModal = false;
    this.servicioEditForm.reset();
    this.servicioSeleccionado = null;
  }

  // Método para verificar si un campo tiene errores en el formulario de edición
  hasEditError(field: string): boolean {
    const control = this.servicioEditForm.get(field);
    return !!(control && control.invalid && (control.dirty || control.touched));
  }

  // Método para obtener el mensaje de error del formulario de edición
  getEditErrorMessage(field: string): string {
    const control = this.servicioEditForm.get(field);
    if (control?.errors) {
      if (control.errors['required']) {
        return 'Este campo es obligatorio';
      }
      if (control.errors['minlength']) {
        const requiredLength = control.errors['minlength'].requiredLength;
        return `Mínimo ${requiredLength} caracteres`;
      }
    }
    return '';
  }

  // Actualizar servicio externo
  actualizarServicioExterno(): void {
    if (this.servicioEditForm.valid && this.servicioSeleccionado) {
      this.editModalLoading = true;

      const servicioData: CrearServiciosExternosDto = {
        nombre: this.servicioEditForm.get('nombre')?.value,
        descripcion: this.servicioEditForm.get('descripcion')?.value
      };

      this.serviciosExternosService.actualizarServicioExterno(this.servicioSeleccionado.id, servicioData).subscribe({
        next: (response) => {
          this.editModalLoading = false;
          Swal.fire({
            icon: 'success',
            title: 'Éxito',
            text: 'Servicio externo actualizado correctamente',
            timer: 2000,
            showConfirmButton: false
          });
          this.closeEditModal();
          this.cargarServiciosExternos(); // Recargar la lista
        },
        error: (error) => {
          this.editModalLoading = false;
          console.error('Error al actualizar servicio externo:', error);
          Swal.fire({
            icon: 'error',
            title: 'Error',
            text: error.error?.message || 'No se pudo actualizar el servicio externo'
          });
        }
      });
    } else {
      // Marcar todos los campos como tocados para mostrar errores
      Object.keys(this.servicioEditForm.controls).forEach(key => {
        this.servicioEditForm.get(key)?.markAsTouched();
      });
    }
  }



  actualizarDatos(): void {
    this.cargarServiciosExternos();
  }

  // Getters
  get totalServicios(): number {
    return this.serviciosExternos.length;
  }

  get totalFiltrados(): number {
    return this.serviciosFiltrados.length;
  }

  get serviciosPaginados(): ListarServicosExternosDto[] {
    const startIndex = (this.currentPage - 1) * this.itemsPerPage;
    const endIndex = startIndex + this.itemsPerPage;
    return this.serviciosFiltrados.slice(startIndex, endIndex);
  }

}
