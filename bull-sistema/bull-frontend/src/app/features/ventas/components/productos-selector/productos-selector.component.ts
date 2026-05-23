import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { ProductosService } from '../../../../services/productos.service';
import { ListarProductoDto } from '../../../oferta/dto/oferta.repuesta.dto';
import { tipoPresentacion } from '../../../../commom/enums/tipos.enum';

@Component({
  selector: 'app-productos-selector',
  templateUrl: './productos-selector.component.html',
  styleUrls: ['./productos-selector.component.css']
})
export class ProductosSelectorComponent implements OnInit {
  @Input() productosEnCarrito: number[] = [];
  @Output() productoAgregado = new EventEmitter<{
    producto: any,
    presentacion: string,
    cantidad: number,
    descuentoPorcentaje?: number,
    precioUnitario?: number,
    precioConDescuento?: number,
    subtotal?: number
  }>();

  productos: ListarProductoDto[] = [];
  productosFiltrados: ListarProductoDto[] = [];
  loading = false;

  // Filtros y búsqueda
  searchTerm = '';
  filtroStock = 'disponible'; // Cambiado para mostrar solo productos disponibles por defecto
  ordenarPor = 'nombre'; // nombre, codigo, stock
  verModo = 'grid'; // grid, list

  // Modal para agregar producto
  productoSeleccionado?: ListarProductoDto;
  mostrandoModal = false;
  presentacionSeleccionada = '';
  cantidadSeleccionada = 1;
  descuentoPorcentaje = 0;

  // Paginación
  currentPage = 1;
  itemsPerPage = 12;
  totalPages = 0;

  // Enums
  tipoPresentacion = tipoPresentacion;

  constructor(private productosService: ProductosService) {}

  ngOnInit(): void {
    this.cargarProductos();
  }

  cargarProductos(): void {
    this.loading = true;
    this.productosService.listarProductos().subscribe({
      next: (productos) => {
        this.productos = productos;
        this.aplicarFiltros();
        this.loading = false;
      },
      error: (error) => {
        this.loading = false;
        console.error('Error al cargar productos:', error);
      }
    });
  }

  aplicarFiltros(): void {
    let productosFiltrados = [...this.productos];

    // Filtro por búsqueda
    if (this.searchTerm.trim()) {
      const term = this.searchTerm.toLowerCase();
      productosFiltrados = productosFiltrados.filter(p =>
        p.nombre.toLowerCase().includes(term) ||
        p.codigo.toLowerCase().includes(term)
      );
    }

    // Filtro por stock
    switch (this.filtroStock) {
      case 'disponible':
        productosFiltrados = productosFiltrados.filter(p => this.tieneStockDisponible(p));
        break;
      case 'critico':
        productosFiltrados = productosFiltrados.filter(p =>
          this.tieneStockDisponible(p) && this.tieneStockCritico(p)
        );
        break;
      case 'sinStock':
        productosFiltrados = productosFiltrados.filter(p => !this.tieneStockDisponible(p));
        break;
    }

    // Ordenamiento
    switch (this.ordenarPor) {
      case 'nombre':
        productosFiltrados.sort((a, b) => a.nombre.localeCompare(b.nombre));
        break;
      case 'codigo':
        productosFiltrados.sort((a, b) => a.codigo.localeCompare(b.codigo));
        break;
      case 'stock':
        productosFiltrados.sort((a, b) => this.getTotalStockForSorting(b) - this.getTotalStockForSorting(a));
        break;
    }

    this.productosFiltrados = productosFiltrados;
    this.calcularPaginacion();
  }

  calcularPaginacion(): void {
    this.totalPages = Math.ceil(this.productosFiltrados.length / this.itemsPerPage);
    if (this.currentPage > this.totalPages) {
      this.currentPage = 1;
    }
  }

  get productosPaginados(): ListarProductoDto[] {
    const startIndex = (this.currentPage - 1) * this.itemsPerPage;
    return this.productosFiltrados.slice(startIndex, startIndex + this.itemsPerPage);
  }

  cambiarPagina(page: number): void {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
    }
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

  seleccionarProducto(producto: ListarProductoDto): void {
    if (!this.isProductoEnCarrito(producto.id) && this.tieneStockDisponible(producto)) {
      this.productoSeleccionado = producto;

      // Auto-seleccionar la primera presentación disponible
      const presentacionesConStock = producto.stockPresentacion?.filter(p => p.stock > 0) || [];
      if (presentacionesConStock.length > 0) {
        this.presentacionSeleccionada = presentacionesConStock[0].presentacion;
      } else {
        this.presentacionSeleccionada = '';
      }

      this.cantidadSeleccionada = 1;
      this.descuentoPorcentaje = 0;
      this.mostrandoModal = true;
    }
  }

  cerrarModal(): void {
    this.mostrandoModal = false;
    this.productoSeleccionado = undefined;
    this.presentacionSeleccionada = '';
    this.cantidadSeleccionada = 1;
    this.descuentoPorcentaje = 0;
  }

  onPresentacionChange(): void {
    // Reset cantidad cuando cambie la presentación
    this.cantidadSeleccionada = 1;
    this.descuentoPorcentaje = 0;
  }

  getSubtotalSinDescuento(): number {
    return this.getPrecioUnitario() * this.cantidadSeleccionada;
  }

  getPresentacionesConStock(producto: ListarProductoDto): any[] {
    if (!producto || !producto.stockPresentacion) return [];

    return producto.stockPresentacion
      .filter(p => p.stock > 0)
      .map(p => ({
        presentacion: p.presentacion, // Usar el valor original
        stock: p.stock,
        precio: p.precioUnitario,
        stockMinimo: p.stockMinimo
      }));
  }

  adjustCantidad(delta: number): void {
    const nuevaCantidad = this.cantidadSeleccionada + delta;
    const stockDisponible = this.getStockDisponible();

    if (nuevaCantidad >= 1 && nuevaCantidad <= stockDisponible) {
      this.cantidadSeleccionada = nuevaCantidad;
    }
  }

  getMontoDescuento(): number {
    const subtotal = this.getSubtotalSinDescuento();
    return (subtotal * this.descuentoPorcentaje) / 100;
  }

  confirmarAgregarProducto(): void {
    if (!this.productoSeleccionado || !this.presentacionSeleccionada || this.cantidadSeleccionada <= 0) {
      return;
    }

    const presentacionData = this.productoSeleccionado.stockPresentacion?.find(
      p => p.presentacion === this.presentacionSeleccionada
    );

    if (!presentacionData || this.cantidadSeleccionada > presentacionData.stock) {
      alert('Stock insuficiente');
      return;
    }

    // Crear el producto en formato para agregar a la canasta
    const productoParaAgregar = {
      id: this.productoSeleccionado.id,
      codigo: this.productoSeleccionado.codigo,
      nombre: this.productoSeleccionado.nombre,
      categoria: this.productoSeleccionado.tipo,
      imagen: '',
      presentaciones: this.productoSeleccionado.stockPresentacion?.map(stock => ({
        tipo: stock.presentacion,
        precio: stock.precioUnitario,
        stock: stock.stock
      })) || []
    };

    this.productoAgregado.emit({
      producto: productoParaAgregar,
      presentacion: this.presentacionSeleccionada,
      cantidad: this.cantidadSeleccionada,
      descuentoPorcentaje: this.descuentoPorcentaje,
      precioUnitario: this.getPrecioUnitario(),
      precioConDescuento: this.getSubtotalCalculado() / this.cantidadSeleccionada,
      subtotal: this.getSubtotalCalculado()
    });

    this.cerrarModal();
  }

  getStockDisponible(): number {
    if (!this.productoSeleccionado || !this.presentacionSeleccionada) return 0;

    const presentacion = this.productoSeleccionado.stockPresentacion?.find(
      p => p.presentacion === this.presentacionSeleccionada
    );

    return presentacion ? presentacion.stock : 0;
  }

  getPrecioUnitario(): number {
    if (!this.productoSeleccionado || !this.presentacionSeleccionada) return 0;

    const presentacion = this.productoSeleccionado.stockPresentacion?.find(
      p => p.presentacion === this.presentacionSeleccionada
    );

    return presentacion ? presentacion.precioUnitario : 0;
  }

  getSubtotalCalculado(): number {
    const subtotal = this.getSubtotalSinDescuento();
    const descuento = this.getMontoDescuento();
    return subtotal - descuento;
  }

  getStockMinimoSeleccionado(): number {
    if (!this.productoSeleccionado || !this.presentacionSeleccionada) return 0;

    const presentacion = this.productoSeleccionado.stockPresentacion?.find(
      p => p.presentacion === this.presentacionSeleccionada
    );

    return presentacion ? presentacion.stockMinimo : 0;
  }

  volver(): void {
    window.history.back();
  }

  isProductoEnCarrito(productoId: number): boolean {
    return this.productosEnCarrito.includes(productoId);
  }

  // Métodos para stock
  getStockUnidad(producto: ListarProductoDto): number {
    return producto.stockPresentacion?.find(s => s.presentacion === tipoPresentacion.UNIDAD)?.stock || 0;
  }

  getStockMinimoUnidad(producto: ListarProductoDto): number {
    return producto.stockPresentacion?.find(s => s.presentacion === tipoPresentacion.UNIDAD)?.stockMinimo || 0;
  }

  getStockBlister(producto: ListarProductoDto): number {
    return producto.stockPresentacion?.find(s => s.presentacion === tipoPresentacion.BLISTER)?.stock || 0;
  }

  getStockMinimoBlister(producto: ListarProductoDto): number {
    return producto.stockPresentacion?.find(s => s.presentacion === tipoPresentacion.BLISTER)?.stockMinimo || 0;
  }

  getStockCaja(producto: ListarProductoDto): number {
    return producto.stockPresentacion?.find(s => s.presentacion === tipoPresentacion.CAJA)?.stock || 0;
  }

  getStockMinimoCaja(producto: ListarProductoDto): number {
    return producto.stockPresentacion?.find(s => s.presentacion === tipoPresentacion.CAJA)?.stockMinimo || 0;
  }

  getStockStatus(producto: ListarProductoDto): string {
    if (!this.tieneStockDisponible(producto)) return 'sin-stock';
    if (this.tieneStockCritico(producto)) return 'critico';
    return 'disponible';
  }

  private formatearNombrePresentacion(presentacion: string): string {
    switch(presentacion) {
      case tipoPresentacion.UNIDAD: return 'UNIDAD';
      case tipoPresentacion.CAJA: return 'CAJA';
      case tipoPresentacion.BLISTER: return 'BLISTER';
      default: return presentacion.toUpperCase();
    }
  }

  filtrarProductos(): void {
    let productosFiltrados = [...this.productos];
    if (this.searchTerm.trim()) {
      const term = this.searchTerm.toLowerCase();
      productosFiltrados = productosFiltrados.filter(p =>
        p.nombre.toLowerCase().includes(term) ||
        p.codigo.toLowerCase().includes(term)
      );
    }

    // Ordenar alfabéticamente
    productosFiltrados.sort((a, b) => a.nombre.localeCompare(b.nombre));
    this.productosFiltrados = productosFiltrados;
  }

  getProductosDisponibles(): number {
    return this.productos.filter(p => this.tieneStockDisponible(p)).length;
  }

  // Nuevos métodos para verificar stock en cualquier presentación
  tieneStockDisponible(producto: ListarProductoDto): boolean {
    return producto.stockPresentacion?.some(p => p.stock > 0) || false;
  }

  tieneStockCritico(producto: ListarProductoDto): boolean {
    // Un producto es crítico si tiene stock pero alguna presentación está en nivel crítico
    const presentacionesConStock = producto.stockPresentacion?.filter(p => p.stock > 0) || [];
    return presentacionesConStock.some(p => p.stock <= p.stockMinimo);
  }

  getTotalStockProducto(producto: ListarProductoDto): number {
    return producto.stockPresentacion?.reduce((total, p) => total + p.stock, 0) || 0;
  }

  // Método para mostrar información resumida del stock
  getStockInfo(producto: ListarProductoDto): string {
    const presentaciones = producto.stockPresentacion || [];
    const conStock = presentaciones.filter(p => p.stock > 0);

    if (conStock.length === 0) {
      return 'Sin stock';
    }

    if (conStock.length === presentaciones.length) {
      return 'Stock completo';
    }

    const nombres = conStock.map(p => {
      switch(p.presentacion) {
        case tipoPresentacion.UNIDAD: return 'Unidad';
        case tipoPresentacion.CAJA: return 'Caja';
        case tipoPresentacion.BLISTER: return 'Blister';
        default: return p.presentacion;
      }
    });

    return `Stock en: ${nombres.join(', ')}`;
  }

  // Método mejorado para el ordenamiento por stock
  private getTotalStockForSorting(producto: ListarProductoDto): number {
    return this.getTotalStockProducto(producto);
  }
}
