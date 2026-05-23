import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AlmacenService } from '../../../services/almacen.service';
import { DetalleAlamacen } from '../dto/almacen.respuestas';
import Swal from 'sweetalert2';
import { ListarProductoDto } from '../../oferta/dto/oferta.repuesta.dto';
import { tipoPresentacion, tipoProducto } from '../../../commom/enums/tipos.enum';
import { estadoProducto } from '../../../commom/enums/estados.enum';

@Component({
  selector: 'app-detalle-alamcen',
  templateUrl: './detalle-alamcen.component.html',
  styleUrl: './detalle-alamcen.component.css'
})
export class DetalleAlmacenComponent implements OnInit {
  public almacenId!: number;
  public detalleAlmacen: DetalleAlamacen | null = null;
  public productos: ListarProductoDto[] = [];
  public loading = false;
  public error = false;

  // Filtros para productos
  public terminoBusqueda = '';
  public estadoFiltro = 'todos';
  public tipoFiltro = 'todos';
  public productosFiltrados: ListarProductoDto[] = [];
  public tipoPresentacion = tipoPresentacion;


  get estadosDisponibles() {
    return [
      { value: 'todos', label: 'Todos los estados' },
      ...Object.values(estadoProducto).map(estado => ({
        value: estado,
        label: estado.charAt(0).toUpperCase() + estado.slice(1).toLowerCase()
      }))
    ];
  }

  get tiposDisponibles() {
    return [
      { value: 'todos', label: 'Todos los tipos' },
      ...Object.values(tipoProducto).map(tipo => ({
        value: tipo,
        label: tipo.charAt(0).toUpperCase() + tipo.slice(1).toLowerCase()
      }))
    ];
  }

  constructor(
    private readonly route: ActivatedRoute,
    private readonly router: Router,
    private readonly almacenService: AlmacenService
  ) { }

  ngOnInit(): void {
    this.almacenId = this.route.snapshot.params['id'];
    this.cargarDetalleAlmacen();
  }

  cargarDetalleAlmacen(): void {
    this.loading = true;
    this.error = false;

    this.almacenService.getDetalleAlmacen(this.almacenId).subscribe({
      next: (data: DetalleAlamacen) => {
        this.detalleAlmacen = data;
        this.productos = data.productos || [];
        this.productosFiltrados = [...this.productos];
        this.loading = false;
      },
      error: (err) => {
        console.error('Error al obtener el detalle del almacén:', err);
        this.error = true;
        this.loading = false;

        Swal.fire({
          title: 'Error',
          text: 'No se pudo cargar el detalle del almacén. Inténtalo de nuevo.',
          icon: 'error',
          confirmButtonColor: '#ff9800',
          background: '#fff'
        });
      }
    });
  }

  // Métodos de filtrado
  filtrarProductos(): void {
    let productosFiltrados = [...this.productos];

    // Filtrar por término de búsqueda
    if (this.terminoBusqueda.trim()) {
      const termino = this.terminoBusqueda.toLowerCase().trim();
      productosFiltrados = productosFiltrados.filter(producto =>
        producto.nombre.toLowerCase().includes(termino) ||
        producto.codigo.toLowerCase().includes(termino) ||
        producto.id.toString().includes(termino)
      );
    }

    // Filtrar por estado
    if (this.estadoFiltro !== 'todos') {
      productosFiltrados = productosFiltrados.filter(producto =>
        producto.estado.toLowerCase() === this.estadoFiltro.toLowerCase()
      );
    }

    // Filtrar por tipo
    if (this.tipoFiltro !== 'todos') {
      productosFiltrados = productosFiltrados.filter(producto =>
        producto.tipo.toLowerCase() === this.tipoFiltro.toLowerCase()
      );
    }

    this.productosFiltrados = productosFiltrados;
  }

  onBusquedaChange(): void {
    this.filtrarProductos();
  }

  onEstadoChange(): void {
    this.filtrarProductos();
  }

  onTipoChange(): void {
    this.filtrarProductos();
  }

  limpiarFiltros(): void {
    this.terminoBusqueda = '';
    this.estadoFiltro = 'todos';
    this.tipoFiltro = 'todos';
    this.filtrarProductos();
  }

  get totalProductos(): number {
    return this.productos.length;
  }

  get totalProductosFiltrados(): number {
    return this.productosFiltrados.length;
  }

  get productosDisponibles(): number {
    return this.productos.filter(p => p.estado.toLowerCase() === estadoProducto.DISPONIBLE.toLowerCase()).length;
  }

  // Nuevos getters para estadísticas mejoradas
  get productosActivos(): number {
    return this.productos.filter(p =>
      p.estado.toLowerCase() === estadoProducto.DISPONIBLE.toLowerCase()
    ).length;
  }

  get stockPorUnidad(): number {
    let total = 0;
    this.productos.forEach(producto => {
      if (producto.stockPresentacion && Array.isArray(producto.stockPresentacion)) {
        const stockUnidad = producto.stockPresentacion.find(stock =>
          stock.presentacion?.toLowerCase() === 'unidad'
        );
        if (stockUnidad) {
          total += stockUnidad.stock || 0;
        }
      }
    });
    return total;
  }

  get stockPorCaja(): number {
    let total = 0;
    this.productos.forEach(producto => {
      if (producto.stockPresentacion && Array.isArray(producto.stockPresentacion)) {
        const stockCaja = producto.stockPresentacion.find(stock =>
          stock.presentacion?.toLowerCase() === 'caja'
        );
        if (stockCaja) {
          total += stockCaja.stock || 0;
        }
      }
    });
    return total;
  }

  get stockPorBlister(): number {
    let total = 0;
    this.productos.forEach(producto => {
      if (producto.stockPresentacion && Array.isArray(producto.stockPresentacion)) {
        const stockBlister = producto.stockPresentacion.find(stock =>
          stock.presentacion?.toLowerCase() === 'blister'
        );
        if (stockBlister) {
          total += stockBlister.stock || 0;
        }
      }
    });
    return total;
  }




  getStockPorPresentacion(producto: ListarProductoDto, presentacion: string): any {
    // Verificar que stockPresentacion existe y es un array
    if (!producto.stockPresentacion || !Array.isArray(producto.stockPresentacion)) {
      return null;
    }

    const stockEncontrado = producto.stockPresentacion.find(stock =>
      stock.presentacion && stock.presentacion.toLowerCase() === presentacion.toLowerCase()
    );

    return stockEncontrado || null;
  }
}
