import { Component, OnInit } from '@angular/core';
import { AlmacenService } from '../../services/almacen.service';
import { allAlmacen } from './dto/almacen.respuestas';
import Swal from 'sweetalert2';
import { estadoAlmacen } from '../../commom/enums/estados.enum';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';

@Component({
  selector: 'app-almacen',
  templateUrl: './almacen.component.html',
  styleUrl: './almacen.component.css'
})
export class AlmacenComponent implements OnInit {

  // Datos
  almacenData: allAlmacen[] = [];
  almacenesFiltrados: allAlmacen[] = [];

  // Estados de carga
  loadingData = false;

  // Filtros
  terminoBusqueda = '';
  estadoFiltro = 'todos';

  estadosDisponibles = [
      { value: 'todos', label: 'Todos los estados' },
        ...Object.values(estadoAlmacen).map(estado => ({
        value: estado,
        label: estado.charAt(0).toUpperCase() + estado.slice(1).toLowerCase()
      }))
  ];

  almacenForm!: FormGroup;

  // Modal para agregar almacén
  modalAlmacen = {
    visible: false,
    loading: false
  };

  // Modal para cambiar estado
  modalCambioEstado = {
    visible: false,
    loading: false,
    almacen: null as allAlmacen | null,
    estadoSeleccionado: ''
  };

  // Modal para actualizar almacén
  modalActualizar = {
    visible: false,
    loading: false,
    almacen: null as allAlmacen | null
  };

  // Formulario para actualizar
  actualizarForm!: FormGroup;

  // Estados disponibles para el select
  estadosAlmacen = Object.values(estadoAlmacen);

  constructor(
    private almacenService: AlmacenService,
    private fb: FormBuilder,
    private router: Router
  ) { }

  ngOnInit(): void {
    this.inicializarFormulario();
    this.inicializarFormularioActualizar();
    this.ListarAlmacenes();
  }

  getEstadoLabel(estado: string): string {
    switch (estado.toLowerCase()) {
      case 'vacio':
        return 'Vacio';
      case 'lleno':
        return 'LLeno';
      default:
        return estado;
    }
  }

  // Métodos principales
  ListarAlmacenes(): void {
    this.loadingData = true;
    this.almacenService.getALL().subscribe({
      next: (data) => {
        this.almacenData = data;
        this.almacenesFiltrados = [...this.almacenData];
        this.filtrarAlmacenes();
        this.loadingData = false;
        console.log('Almacenes cargados:', data);
      },
      error: (error) => {
        console.error('Error al cargar almacenes:', error);
        this.loadingData = false;
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: 'No se pudieron cargar los almacenes. Por favor, inténtalo de nuevo.',
          confirmButtonText: 'Aceptar'
        });
      }
    });
  }

  inicializarFormulario(): void {
    this.almacenForm = this.fb.group({
      direccion: ['', [Validators.required, Validators.minLength(5), Validators.maxLength(100)]],
    });
  }

  inicializarFormularioActualizar(): void {
    this.actualizarForm = this.fb.group({
      direccion: ['', [Validators.required, Validators.minLength(5), Validators.maxLength(100)]],
    });
  }

  // Abrir modal para agregar almacén
  agregarAlmacen(): void {
    this.almacenForm.reset();
    this.modalAlmacen.visible = true;
  }

  // Cerrar modal
  cerrarModalAlmacen(): void {
    this.modalAlmacen.visible = false;
    this.modalAlmacen.loading = false;
    this.almacenForm.reset();
  }

  // Guardar almacén
  guardarAlmacen(): void {
    if (this.almacenForm.invalid) {
      this.almacenForm.markAllAsTouched();
      return;
    }

    this.modalAlmacen.loading = true;

    this.almacenService.setAlmacen(this.almacenForm.value).subscribe({
      next: (response) => {
        this.modalAlmacen.loading = false;
        this.cerrarModalAlmacen();

        Swal.fire({
          icon: 'success',
          title: '¡Éxito!',
          text: response.message || 'Almacén agregado correctamente',
          timer: 3000,
          timerProgressBar: true,
          showConfirmButton: false,
          toast: true,
          position: 'top-end'
        });

        this.ListarAlmacenes();
      },
      error: (error) => {
        this.modalAlmacen.loading = false;
        console.error('Error al agregar almacén:', error);

        const errorMessage = error.error?.message || 'No se pudo agregar el almacén. Por favor, inténtalo de nuevo.';

        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: errorMessage,
          confirmButtonText: 'Aceptar'
        });
      }
    });
  }

  // Métodos de filtrado
  filtrarAlmacenes(): void {
    let almacenesFiltrados = [...this.almacenData];

    // Filtrar por estado
    if (this.estadoFiltro != 'todos') {
      almacenesFiltrados = almacenesFiltrados.filter(almacen =>
        almacen.estado.toLowerCase() === this.estadoFiltro.toLowerCase()
      );
    }

    // Filtrar por búsqueda de texto
    if (this.terminoBusqueda.trim()) {
      const termino = this.terminoBusqueda.toLowerCase().trim();
      almacenesFiltrados = almacenesFiltrados.filter(almacen =>
        almacen.codigo.toLowerCase().includes(termino) ||
        almacen.direccion.toLowerCase().includes(termino) ||
        almacen.id.toString().includes(termino)
      );
    }

    this.almacenesFiltrados = almacenesFiltrados;
  }

  onEstadoFiltroChange(): void {
    this.filtrarAlmacenes();
  }

  limpiarBusqueda(): void {
    this.terminoBusqueda = '';
    this.filtrarAlmacenes();
  }

  limpiarTodosFiltros(): void {
    this.terminoBusqueda = '';
    this.estadoFiltro = 'todos';
    this.filtrarAlmacenes();
  }

  // Propiedades calculadas
  get totalAlmacenesFiltrados(): number {
    return this.almacenesFiltrados.length;
  }

  get tieneFiltroActivo(): boolean {
    return this.tieneBusquedaActiva || this.tieneEstadoFiltroActivo;
  }

  get tieneBusquedaActiva(): boolean {
    return this.terminoBusqueda.trim().length > 0;
  }

  get tieneEstadoFiltroActivo(): boolean {
    return this.estadoFiltro !== 'todos' && this.estadoFiltro.length > 0;
  }

  // Método para abrir modal de cambio de estado
   async cambiarEstado(almacen: allAlmacen) {
      // Opciones de estado disponibles
      const estadosDisponibles = this.estadosDisponibles.filter(e => e.value !== 'todos');

      // Crear opciones para el select de SweetAlert2
      const inputOptions: Record<string, string> = {};
      estadosDisponibles.forEach((estado) => {
        inputOptions[estado.value] = estado.label;
      });

      const { value: nuevoEstado } = await Swal.fire({
        title: 'Cambiar estado del almacén',
        text: `Selecciona el nuevo estado para ${almacen.codigo}`,
        input: 'select',
        inputOptions: inputOptions,
        inputValue: almacen.estado,
        showCancelButton: true,
        confirmButtonText: 'Cambiar estado',
        cancelButtonText: 'Cancelar',
        inputValidator: (value) => {
          if (!value) {
            return 'Debes seleccionar un estado'
          }
          return null;
        }
      });

      if (nuevoEstado && nuevoEstado !== almacen.estado) {
        this.almacenService.cambiarEstadoAlmacen(almacen.id, nuevoEstado).subscribe({
          next: (data) => {
            Swal.fire({
              icon: 'success',
              title: 'Estado actualizado',
              text: `${data.message}`,
              timer: 2000,
              showConfirmButton: false
            });
            // Actualizar la lista
            this.ListarAlmacenes();
          },
          error: (err) => {
            console.error('Error al cambiar estado del almacén:', err);
            Swal.fire({
              icon: 'error',
              title: 'Error',
               text: `${err.error.message}`,
            });
          }
        });
      }
    }


  // Método para abrir modal de actualización
  actualizarAlmacen(almacen: allAlmacen): void {
    this.modalActualizar.almacen = almacen;
    this.actualizarForm.patchValue({
      direccion: almacen.direccion
    });
    this.modalActualizar.visible = true;
  }

  // Cerrar modal de actualización
  cerrarModalActualizar(): void {
    this.modalActualizar.visible = false;
    this.modalActualizar.loading = false;
    this.modalActualizar.almacen = null;
    this.actualizarForm.reset();
  }

  // Confirmar actualización
  confirmarActualizacion(): void {
    if (!this.modalActualizar.almacen || this.actualizarForm.invalid) {
      return;
    }

    this.modalActualizar.loading = true;
    const almacen = this.modalActualizar.almacen;
    const datosActualizados = this.actualizarForm.value;

    this.almacenService.actualizarAlmacen(almacen.id, datosActualizados).subscribe({
      next: (response: {message: string}) => {
        // Actualizar los datos en la lista
        almacen.direccion = datosActualizados.direccion;

        Swal.fire({
          title: '¡Éxito!',
          text: 'El almacén ha sido actualizado correctamente.',
          icon: 'success',
          confirmButtonColor: '#ff9800',
          background: '#fff'
        });

        this.cerrarModalActualizar();
        this.filtrarAlmacenes();
      },
      error: (error: any) => {
        this.modalActualizar.loading = false;
        console.error('Error al actualizar almacén:', error);

        Swal.fire({
          title: 'Error',
          text: error.error.message,
          icon: 'error',
          confirmButtonColor: '#ff9800',
          background: '#fff'
        });
      }
    });
  }

  // Método para ver detalle del almacén
  verDetalle(almacen: allAlmacen) {
    this.router.navigate(['/home/almacen', almacen.id]);
  }
}
