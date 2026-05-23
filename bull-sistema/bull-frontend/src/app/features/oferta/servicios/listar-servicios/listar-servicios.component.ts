import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { ServiciosService } from '../../../../services/servicios.service';
import Swal from 'sweetalert2';
import { ListarServicoDto } from '../../dto/oferta.repuesta.dto';
import { TipoServicio } from '../../../../commom/enums/tipos.enum';
import { estadoServicio } from '../../../../commom/enums/estados.enum';

@Component({
  selector: 'app-listar-servicios',
  templateUrl: './listar-servicios.component.html',
  styleUrl: './listar-servicios.component.css'
})
export class ListarServiciosComponent implements OnInit, OnDestroy {
  servicios: ListarServicoDto[] = [];
  serviciosFiltrados: ListarServicoDto[] = [];
  searchTerm: string = '';
  estadoFiltro: string = 'todos';
  tipoFiltro: string = 'todos';
  loading = false;
  actionLoading: { [key: string]: boolean } = {};

  // Enum para usar en el template
  EstadoServicio = estadoServicio;
  TipoServicio = TipoServicio;

  // Opciones para el filtro de estado
  estadosDisponibles = [
    { value: 'todos', label: 'Todos los estados', icon: 'fas fa-list' },
      ...Object.values(estadoServicio).map(estado => ({
        value: estado.toLowerCase(),
        label: estado.charAt(0).toUpperCase() + estado.slice(1).toLowerCase(),
        icon: this.getEstadoIcon(estado)
      }))
  ];

  // Opciones para el filtro de tipo
  tiposDisponibles = [
    { value: 'todos', label: 'Todos los tipos', icon: 'fas fa-list' },
    ...Object.values(TipoServicio).map(tipo => ({
      value: tipo.toLowerCase(),
      label: tipo.charAt(0).toUpperCase() + tipo.slice(1).toLowerCase(),
      icon: this.getTipoIconForFilter(tipo)
    }))
  ];

  constructor(
    private servicioService: ServiciosService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.cargarServicios();
  }

  cargarServicios() {
    this.loading = true;
    this.servicioService.listarServicios().subscribe({
      next: (data) => {
        this.servicios = data;
        this.filtrarServicios();
        this.loading = false;
      },
      error: (error) => {
        this.loading = false;
        console.error('Error al cargar servicios:', error);
        Swal.fire({
          icon: 'error',
          title: 'Error al cargar los servicios',
          text: error.error?.message || 'Error desconocido'
        });
      }
    });
  }

  filtrarServicios() {
    let serviciosFiltrados = [...this.servicios];

    // Aplicar filtro de estado primero
    if (this.estadoFiltro !== 'todos') {
      serviciosFiltrados = serviciosFiltrados.filter(servicio =>
        servicio.estado.toLowerCase() === this.estadoFiltro
      );
    }

    // Aplicar filtro de tipo
    if (this.tipoFiltro !== 'todos') {
      serviciosFiltrados = serviciosFiltrados.filter(servicio =>
        servicio.tipo.toLowerCase() === this.tipoFiltro
      );
    }

    // Aplicar filtro de búsqueda de texto
    if (this.searchTerm.trim()) {
      const termino = this.searchTerm.toLowerCase().trim();
      serviciosFiltrados = serviciosFiltrados.filter(servicio => {
        const textoCompleto = [
          servicio.nombre,
          servicio.codigo,
          servicio.descripcion,
          servicio.tipo,
          servicio.estado
        ].join(' ').toLowerCase();

        return textoCompleto.includes(termino);
      });
    }

    this.serviciosFiltrados = serviciosFiltrados;
  }

  getEstadoLabel(estado: string): string {
    switch (estado.toLowerCase()) {
      case estadoServicio.ACTIVO.toLowerCase():
        return 'Activos';
      case estadoServicio.INACTIVO.toLowerCase():
        return 'Inactivos';
      default:
        return 'Todos';
    }
  }

  getTipoLabel(tipo: string): string {
    switch (tipo.toLowerCase()) {
      case TipoServicio.CLINICO.toLowerCase():
        return 'Clínicos';
      case TipoServicio.ESTETICO.toLowerCase():
        return 'Estéticos';
      case TipoServicio.ALQUILER.toLowerCase():
        return 'Alquiler';
      default:
        return 'Todos';
    }
  }

  getTipoIcon(tipo: TipoServicio): string {
    switch (tipo) {
      case TipoServicio.CLINICO:
        return 'fa-stethoscope';
      case TipoServicio.ESTETICO:
        return 'fa-spa';
      case TipoServicio.ALQUILER:
        return 'fa-key';
      default:
        return 'fa-concierge-bell';
    }
  }

  getEstadoIcon(estado: estadoServicio): string {
    switch (estado) {
      case estadoServicio.ACTIVO:
        return 'fas fa-check-circle';
      case estadoServicio.INACTIVO:
        return 'fas fa-pause-circle';
      default:
        return 'fas fa-circle';
    }
  }

  getTipoIconForFilter(tipo: TipoServicio): string {
    switch (tipo) {
      case TipoServicio.CLINICO:
        return 'fas fa-stethoscope';
      case TipoServicio.ESTETICO:
        return 'fas fa-spa';
      case TipoServicio.ALQUILER:
        return 'fas fa-key';
      default:
        return 'fas fa-concierge-bell';
    }
  }

  agregarServicio() {
    this.router.navigate(['/home/servicios/registrarServicio']);
  }

  editarServicio(servicio: ListarServicoDto) {
    this.router.navigate(['/home/servicios/editarServicio/', servicio.id], {
      state: { servicio: servicio }
    });
  }

  async toggleEstadoServicio(servicio: ListarServicoDto) {
    const nuevoEstado = servicio.estado === estadoServicio.ACTIVO ? estadoServicio.INACTIVO : estadoServicio.ACTIVO;
    const accion = nuevoEstado === estadoServicio.ACTIVO ? 'activar' : 'desactivar';

    const result = await Swal.fire({
      title: `¿${accion.charAt(0).toUpperCase() + accion.slice(1)} servicio?`,
      text: `¿Estás seguro de que deseas ${accion} el servicio "${servicio.nombre}"?`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: nuevoEstado === estadoServicio.ACTIVO ? '#28a745' : '#dc3545',
      cancelButtonColor: '#6c757d',
      confirmButtonText: `Sí, ${accion}`,
      cancelButtonText: 'Cancelar'
    });

    if (result.isConfirmed) {
      const actionKey = `${servicio.id}-toggle`;
      this.actionLoading[actionKey] = true;
      this.servicioService.actualizarEstadoServicio(servicio.id, nuevoEstado).subscribe({
        next: () => {
          servicio.estado = nuevoEstado;
          this.actionLoading[actionKey] = false;
          Swal.fire({
            icon: 'success',
            title: '¡Estado actualizado!',
            text: `El servicio ha sido ${accion === 'activar' ? 'activado' : 'desactivado'} correctamente`,
            timer: 2000,
            showConfirmButton: false
          });
        },
        error: (error) => {
          this.actionLoading[actionKey] = false;
          console.error('Error al actualizar estado del servicio:', error);
          Swal.fire({
            icon: 'error',
            title: 'Error',
            text: error.error?.message || 'Error desconocido',
            confirmButtonText: 'Aceptar'
          });
        }
      });
    }
  }


  isActionLoading(servicioId: number, action: string = 'general'): boolean {
    const key = `${servicioId}-${action}`;
    return this.actionLoading[key] || false;
  }

  isToggleLoading(servicioId: number): boolean {
    return this.isActionLoading(servicioId, 'toggle');
  }

  isEditLoading(servicioId: number): boolean {
    return this.isActionLoading(servicioId, 'edit');
  }

  isDeleteLoading(servicioId: number): boolean {
    return this.isActionLoading(servicioId, 'delete');
  }

  actualizarServicios(): void {
    this.cargarServicios();
  }

  onEstadoFiltroChange(): void {
    this.filtrarServicios();
  }

  onTipoFiltroChange(): void {
    this.filtrarServicios();
  }

  limpiarBusqueda(): void {
    this.searchTerm = '';
    this.filtrarServicios();
  }

  limpiarTodosFiltros(): void {
    this.searchTerm = '';
    this.estadoFiltro = 'todos';
    this.tipoFiltro = 'todos';
    this.filtrarServicios();
  }

  get totalServiciosFiltrados(): number {
    return this.serviciosFiltrados.length;
  }

  get totalServicios(): number {
    return this.servicios.length;
  }

  get tieneFiltroActivo(): boolean {
    return this.searchTerm.trim().length > 0 ||
           this.estadoFiltro !== 'todos' ||
           this.tipoFiltro !== 'todos';
  }

  get tieneBusquedaActiva(): boolean {
    return this.searchTerm.trim().length > 0;
  }

  get tieneEstadoFiltroActivo(): boolean {
    return this.estadoFiltro !== 'todos';
  }

  get tieneTipoFiltroActivo(): boolean {
    return this.tipoFiltro !== 'todos';
  }

  destacarTermino(texto: string): string {
    if (!this.tieneBusquedaActiva || !texto) {
      return texto;
    }

    const termino = this.searchTerm.trim();
    const regex = new RegExp(`(${termino})`, 'gi');
    return texto.replace(regex, '<mark class="search-highlight">$1</mark>');
  }

  // Método original mantenido para compatibilidad
  listarServicios(): void {
    this.cargarServicios();
  }

  ngOnDestroy(): void {
    // Cleanup si es necesario
  }
}
