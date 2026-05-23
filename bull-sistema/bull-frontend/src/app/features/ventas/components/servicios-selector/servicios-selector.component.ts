import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { ServicioParaAgregar } from '../../dto/ventas-interfaces.dto';
import { ServiciosService } from '../../../../services/servicios.service';
import { ListarServicoDto } from '../../../oferta/dto/oferta.repuesta.dto';
import { estadoServicio } from '../../../../commom/enums/estados.enum';

@Component({
  selector: 'app-selector-servicios',
  templateUrl: './servicios-selector.component.html',
  styleUrls: ['./servicios-selector.component.css']
})
export class ServiciosSelectorComponent implements OnInit {
  @Input() serviciosEnCarrito: number[] = [];
  @Output() servicioAgregado = new EventEmitter<{
    servicio: ServicioParaAgregar,
    encargadoId?: number,
    cantidad?: number,
    descuentoPorcentaje?: number,
    precioUnitario?: number,
    precioConDescuento?: number,
    subtotal?: number
  }>();

  servicios: ListarServicoDto[] = [];
  serviciosFiltrados: ListarServicoDto[] = [];
  loading = false;

  // Filtros y búsqueda
  searchTerm = '';
  filtroTipo = 'todos';
  ordenarPor = 'nombre'; // nombre, precio, tipo
  verModo = 'grid'; // grid, list

  // Paginación
  currentPage = 1;
  itemsPerPage = 12;
  totalPages = 0;

  // Modal para agregar servicio
  servicioSeleccionado?: ListarServicoDto;
  mostrandoModal = false;
  cantidadSeleccionada = 1;
  descuentoPorcentaje = 0;

  // Estados
  estadoServicio = estadoServicio;

  constructor(private serviciosService: ServiciosService) {}

  ngOnInit(): void {
    this.cargarServicios();
  }

  cargarServicios(): void {
    this.loading = true;
    this.serviciosService.listarServicios().subscribe({
      next: (servicios) => {
        this.servicios = servicios.filter(s => s.estado === estadoServicio.ACTIVO);
        this.aplicarFiltros();
        this.loading = false;
      },
      error: (error) => {
        this.loading = false;
        console.error('Error al cargar servicios:', error);
      }
    });
  }

  aplicarFiltros(): void {
    let serviciosFiltrados = [...this.servicios];

    // Filtro por búsqueda
    if (this.searchTerm.trim()) {
      const term = this.searchTerm.toLowerCase();
      serviciosFiltrados = serviciosFiltrados.filter(s =>
        s.nombre.toLowerCase().includes(term) ||
        (s.codigo && s.codigo.toLowerCase().includes(term)) ||
        (s.descripcion && s.descripcion.toLowerCase().includes(term))
      );
    }

    // Filtro por tipo
    if (this.filtroTipo !== 'todos') {
      serviciosFiltrados = serviciosFiltrados.filter(s =>
        s.tipo === this.filtroTipo
      );
    }

    // Ordenamiento
    switch (this.ordenarPor) {
      case 'nombre':
        serviciosFiltrados.sort((a, b) => a.nombre.localeCompare(b.nombre));
        break;
      case 'precio':
        serviciosFiltrados.sort((a, b) => (a.precio || 0) - (b.precio || 0));
        break;
      case 'tipo':
        serviciosFiltrados.sort((a, b) => (a.tipo || '').localeCompare(b.tipo || ''));
        break;
    }

    this.serviciosFiltrados = serviciosFiltrados;

    // Recalcular paginación
    this.currentPage = 1;
    this.calcularPaginacion();
  }

  seleccionarServicio(servicio: ListarServicoDto): void {
    if (!this.isServicioAgregado(servicio.id)) {
      this.servicioSeleccionado = servicio;
      this.cantidadSeleccionada = 1;
      this.descuentoPorcentaje = 0;
      this.mostrandoModal = true;
    }
  }

  cerrarModal(): void {
    this.mostrandoModal = false;
    this.servicioSeleccionado = undefined;
    this.cantidadSeleccionada = 1;
    this.descuentoPorcentaje = 0;
  }

  adjustCantidad(delta: number): void {
    const nuevaCantidad = this.cantidadSeleccionada + delta;
    if (nuevaCantidad >= 1) {
      this.cantidadSeleccionada = nuevaCantidad;
    }
  }

  getSubtotalSinDescuento(): number {
    if (!this.servicioSeleccionado) return 0;
    return this.servicioSeleccionado.precio * this.cantidadSeleccionada;
  }

  getMontoDescuento(): number {
    const subtotal = this.getSubtotalSinDescuento();
    return (subtotal * this.descuentoPorcentaje) / 100;
  }

  getSubtotalCalculado(): number {
    const subtotal = this.getSubtotalSinDescuento();
    const descuento = this.getMontoDescuento();
    return subtotal - descuento;
  }

  confirmarAgregarServicio(): void {
    if (!this.servicioSeleccionado || this.cantidadSeleccionada <= 0) {
      return;
    }

    const servicioParaAgregar: ServicioParaAgregar = {
      id: this.servicioSeleccionado.id,
      codigo: this.servicioSeleccionado.codigo,
      nombre: this.servicioSeleccionado.nombre,
      precio: this.servicioSeleccionado.precio,
      estado: this.servicioSeleccionado.estado,
      tipo: this.servicioSeleccionado.tipo || 'GENERAL',
    };

    // Emitir el servicio para agregar a la canasta con descuento
    this.servicioAgregado.emit({
      servicio: servicioParaAgregar,
      cantidad: this.cantidadSeleccionada,
      descuentoPorcentaje: this.descuentoPorcentaje,
      precioUnitario: this.servicioSeleccionado.precio,
      precioConDescuento: this.getSubtotalCalculado() / this.cantidadSeleccionada,
      subtotal: this.getSubtotalCalculado()
    });

    this.cerrarModal();
  }

  getTipoIcon(tipo: string): string {
    switch (tipo?.toLowerCase()) {
      case 'clinico':
        return 'fa-stethoscope';
      case 'estetico':
        return 'fa-spa';
      case 'alquiler':
        return 'fa-key';
      default:
        return 'fa-concierge-bell';
    }
  }

  limpiarFiltros(): void {
    this.searchTerm = '';
    this.filtroTipo = 'todos';
    this.currentPage = 1;
    this.aplicarFiltros();
  }

  volver(): void {
    // Emitir evento para volver o usar el router según la implementación
    window.history.back();
  }

  // Métodos para el nuevo diseño
  get serviciosPaginados(): ListarServicoDto[] {
    const startIndex = (this.currentPage - 1) * this.itemsPerPage;
    return this.serviciosFiltrados.slice(startIndex, startIndex + this.itemsPerPage);
  }

  calcularPaginacion(): void {
    this.totalPages = Math.ceil(this.serviciosFiltrados.length / this.itemsPerPage);
    if (this.currentPage > this.totalPages) {
      this.currentPage = 1;
    }
  }

  paginaAnterior(): void {
    if (this.currentPage > 1) {
      this.currentPage--;
    }
  }

  paginaSiguiente(): void {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
    }
  }

  irAPagina(pagina: number): void {
    if (pagina >= 1 && pagina <= this.totalPages) {
      this.currentPage = pagina;
    }
  }

  get paginasVisibles(): number[] {
    const paginas: number[] = [];
    const inicio = Math.max(1, this.currentPage - 2);
    const fin = Math.min(this.totalPages, this.currentPage + 2);

    for (let i = inicio; i <= fin; i++) {
      paginas.push(i);
    }

    return paginas;
  }

  cambiarVista(modo: 'grid' | 'list'): void {
    this.verModo = modo;
  }

  onSearchChange(event: Event): void {
    this.searchTerm = (event.target as HTMLInputElement).value;
    this.currentPage = 1;
    this.aplicarFiltros();
  }

  onFiltroChange(): void {
    this.currentPage = 1;
    this.aplicarFiltros();
  }

  isServicioAgregado(servicioId: number): boolean {
    return this.serviciosEnCarrito.includes(servicioId);
  }

  getServiciosDisponibles(): number {
    return this.servicios.filter(s => s.estado === estadoServicio.ACTIVO).length;
  }

}
