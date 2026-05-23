import { Component, OnInit } from '@angular/core';
import { ProductosService } from '../../../../services/productos.service';
import Swal from 'sweetalert2'
import { ListarProductoDto } from '../../dto/oferta.repuesta.dto';
import { tipoPresentacion, tipoProducto } from '../../../../commom/enums/tipos.enum';
import { estadoProducto } from '../../../../commom/enums/estados.enum';
import { Router } from '@angular/router';

@Component({
  selector: 'app-listar-productos',
  templateUrl: './listar-productos.component.html',
  styleUrls: ['./listar-productos.component.css']
})
export class ListarProductosComponent implements OnInit {

  // Datos
  productos: ListarProductoDto[] = [];
  productosFiltrados: ListarProductoDto[] = [];

  // Estados
  loading = false;
  searchTerm = '';
  filtroEstado = 'todos';
  filtroTipo = 'todos';

  // Paginación simple
  currentPage = 1;
  itemsPerPage = 10;

  // Opciones de filtros
  estadosDisponibles = [
    { value: 'todos', label: 'Todos los estados' },
    ...Object.values(estadoProducto).map(estado => ({
      value: estado,
      label: estado.charAt(0).toUpperCase() + estado.slice(1).toLowerCase()
    }))
  ];

  tiposDisponibles = [
    { value: 'todos', label: 'Todos los tipos' },
    ...Object.values(tipoProducto).map(tipo => ({
      value: tipo,
      label: tipo.charAt(0).toUpperCase() + tipo.slice(1).toLowerCase()
    }))
  ];
stock: any;
  constructor(
    private router: Router,
    private productosService: ProductosService
  ) { }

  ngOnInit(): void {
    this.cargarProductos();
  }

  async cargarProductos(): Promise<void> {
    this.loading = true;
    try {
      this.productosService.listarProductos().subscribe({
        next: (data) => {
          this.productos = data;
          this.aplicarFiltros();
          this.loading = false;
        },
        error: (error) => {
          console.error('Error al cargar productos:', error);
          this.loading = false;
          Swal.fire({
            icon: 'error',
            title: 'Error al cargar productos',
            text: error.error?.message || 'Error desconocido'
          });
        }
      });
    } catch (error) {
      console.error('Error al cargar productos:', error);
      this.loading = false;
    }
  }

  // Método para cambiar estado del producto
  async cambiarEstado(producto: ListarProductoDto): Promise<void> {
    // Opciones de estado disponibles
    const estadosDisponibles = {
      [estadoProducto.DISPONIBLE]: 'Disponible',
      [estadoProducto.DESCONTINUADO]: 'Descontinuado',
    };

    // Crear opciones para el select de SweetAlert2
    const inputOptions: Record<string, string> = {};
    Object.entries(estadosDisponibles).forEach(([key, value]) => {
      inputOptions[key] = value;
    });

    const { value: nuevoEstado } = await Swal.fire({
      title: 'Cambiar estado del producto',
      text: `Selecciona el nuevo estado para ${producto.nombre}`,
      input: 'select',
      inputOptions: inputOptions,
      inputValue: producto.estado,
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

    if (nuevoEstado && nuevoEstado !== producto.estado) {
      this.productosService.actualizarEstadoProducto(producto.id, nuevoEstado).subscribe({
        next: (data) => {
          Swal.fire({
            icon: 'success',
            title: 'Estado actualizado',
            text: data['mensaje'],
            timer: 2000,
            showConfirmButton: false
          });
          // Actualizar la lista
          this.cargarProductos();
        },
        error: (err) => {
          console.error('Error al cambiar estado del producto:', err);
          Swal.fire({
            icon: 'error',
            title: 'Error',
            text: `${err.error.message}`,
          });
        }
      });
    }
  }

  aplicarFiltros(): void {
    let resultado = [...this.productos];

    // Filtrar por búsqueda
    if (this.searchTerm.trim()) {
      const term = this.searchTerm.toLowerCase().trim();
      resultado = resultado.filter(producto =>
        producto.nombre.toLowerCase().includes(term) ||
        producto.codigo.toLowerCase().includes(term) ||
        producto.Almacen.toLowerCase().includes(term)
      );
    }

    // Filtrar por estado
    if (this.filtroEstado !== 'todos') {
      resultado = resultado.filter(producto =>
        producto.estado.toLowerCase() === this.filtroEstado.toLowerCase()
      );
    }

    // Filtrar por tipo
    if (this.filtroTipo !== 'todos') {
      resultado = resultado.filter(producto =>
        producto.tipo.toLowerCase() === this.filtroTipo.toLowerCase()
      );
    }

    this.productosFiltrados = resultado;
  }

  onSearchChange(): void {
    this.aplicarFiltros();
  }

  onFiltroChange(): void {
    this.aplicarFiltros();
  }

  // Métodos de acciones
  nuevoProducto(): void {
    this.router.navigate(['/home/productos/registrarProducto']);
  }

  editarProducto(producto: ListarProductoDto): void {
    this.router.navigate([`/home/productos/editarProducto/${producto.id}`],{
      state: { producto: producto }
    });
  }


  actualizarDatos(): void {
    this.cargarProductos();
  }

  // Getters
  get totalProductos(): number {
    return this.productos.length;
  }

  get totalFiltrados(): number {
    return this.productosFiltrados.length;
  }

  get productosPaginados(): ListarProductoDto[] {
    const startIndex = (this.currentPage - 1) * this.itemsPerPage;
    const endIndex = startIndex + this.itemsPerPage;
    return this.productosFiltrados.slice(startIndex, endIndex);
  }

  // Método para limpiar filtros
  limpiarFiltros(): void {
    this.searchTerm = '';
    this.filtroEstado = 'todos';
    this.filtroTipo = 'todos';
    this.aplicarFiltros();
  }

  // Método para verificar si hay filtros activos
  hayFiltrosActivos(): boolean {
    return !!(this.searchTerm.trim() || this.filtroEstado !== 'todos' || this.filtroTipo !== 'todos');
  }

  // Método para obtener los filtros activos
  getFiltrosActivos(): string[] {
    const filtros: string[] = [];

    if (this.searchTerm.trim()) {
      filtros.push(`Búsqueda: "${this.searchTerm}"`);
    }

    if (this.filtroEstado && this.filtroEstado !== 'todos') {
      const estadoTexto = this.estadosDisponibles.find(e => e.value === this.filtroEstado)?.label || this.filtroEstado;
      filtros.push(`Estado: ${estadoTexto}`);
    }

    if (this.filtroTipo && this.filtroTipo !== 'todos') {
      const tipoTexto = this.tiposDisponibles.find(t => t.value === this.filtroTipo)?.label || this.filtroTipo;
      filtros.push(`Tipo: ${tipoTexto}`);
    }

    return filtros;
  }

  // Método para obtener stock por presentación específica
  getStockPorPresentacion(producto: ListarProductoDto, presentacion: string): any {
    return producto.stockPresentacion.find(stock =>
      stock.presentacion.toLowerCase() === presentacion.toLowerCase()
    );
  }
}
