import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import Swal from 'sweetalert2';

// Services
import { OrdenCompraServiceService } from '../../../services/orden-compra-service.service';
import { ProductosService } from '../../../services/productos.service';
import { ServiciosExternosService } from '../../../services/servicios-externos.service';

// DTOs
import { CrearOrdenCompraDto, AgregarDetalleAOrdenDto } from '../dto/compras.envios.dto';
import { ListarProductoDto } from '../../oferta/dto/oferta.repuesta.dto';
import { ListarServicosExternosDto } from '../../servvicos-externos/dto/repuesta.serviciosExterno.dto';

// Enums
import { tipoCompra, tipoUnidadCompra, tipoPresentacion } from '../../../commom/enums/tipos.enum';

@Component({
  selector: 'app-crear-orden-compra',
  templateUrl: './crear-orden-compra.component.html',
  styleUrls: ['./crear-orden-compra.component.css']
})
export class CrearOrdenCompraComponent implements OnInit {
  // Formulario principal
  public ordenForm!: FormGroup;

  // Estados de carga
  loading = false;
  loadingProductos = false;
  loadingServicios = false;

  // Datos
  productos: ListarProductoDto[] = [];
  servicios: ListarServicosExternosDto[] = [];

  // Items seleccionados para la orden
  itemsSeleccionados: ItemSeleccionado[] = [];

  // Control de tabs
  tabActivo: 'productos' | 'servicios' = 'productos';

  // Filtros de búsqueda
  searchProductos = '';
  searchServicios = '';
  filtroServicios = '';

  // Enums
  TipoCompra = tipoCompra;
  TipoUnidadCompra = tipoUnidadCompra;

  // Opciones de unidades según tipo - Enfoque dinámico con enums básicos
  get unidadesProducto() {
    return Object.entries(this.TipoUnidadCompra)
      .filter(([key]) => ['UNIDAD', 'BLISTER', 'CAJA'].includes(key))
      .map(([key, value]) => ({
        key,
        value,
        label: this.getLabelForUnit(key)
      }));
  }

  get unidadesServicio() {
    return Object.entries(this.TipoUnidadCompra)
      .filter(([key]) => ['UNIDAD', 'HORA', 'DIA', 'MES'].includes(key))
      .map(([key, value]) => ({
        key,
        value,
        label: this.getLabelForUnit(key)
      }));
  }

  // Método para obtener etiquetas descriptivas de las unidades básicas
  private getLabelForUnit(key: string): string {
    const labels: { [key: string]: string } = {
      'UNIDAD': 'Unidad',
      'BLISTER': 'Blister',
      'CAJA': 'Caja',
      'HORA': 'Hora',
      'DIA': 'Día',
      'MES': 'Mes'
    };

    return labels[key] || key.charAt(0) + key.slice(1).toLowerCase();
  }

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private ordenCompraService: OrdenCompraServiceService,
    private productosService: ProductosService,
    private serviciosService: ServiciosExternosService
  ) {}

  ngOnInit(): void {
    this.inicializarFormulario();
    this.cargarDatos();
  }

  inicializarFormulario(): void {
    this.ordenForm = this.fb.group({
      codigo: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(20)]],
      fechaLimite: ['', [Validators.required, this.fechaFuturaValidator]],
      presupuesto: ['', [Validators.required, Validators.min(0.01), Validators.pattern(/^\d+(\.\d{1,2})?$/)]]
    });

    // Generar código automáticamente
    this.generarCodigo();
  }

  // Validador personalizado para fecha futura
  fechaFuturaValidator(control: any) {
    if (!control.value) return null;

    const fechaSeleccionada = new Date(control.value);
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);

    return fechaSeleccionada > hoy ? null : { fechaPasada: true };
  }

  generarCodigo(): void {
    const fecha = new Date();
    const año = fecha.getFullYear().toString().slice(-2);
    const mes = String(fecha.getMonth() + 1).padStart(2, '0');
    const dia = String(fecha.getDate()).padStart(2, '0');
    const hora = String(fecha.getHours()).padStart(2, '0');
    const minuto = String(fecha.getMinutes()).padStart(2, '0');

    const codigo = `OC${año}${mes}${dia}${hora}${minuto}`;
    this.ordenForm.patchValue({ codigo });
  }

  cargarDatos(): void {
    this.cargarProductos();
    this.cargarServicios();
  }

  cargarProductos(): void {
    this.loadingProductos = true;
    this.productosService.listarProductos().subscribe({
      next: (productos) => {
        this.productos = productos.filter(p => p.estado.toLowerCase() === 'disponible');
        this.loadingProductos = false;
      },
      error: (error) => {
        console.error('Error al cargar productos:', error);
        this.loadingProductos = false;
        this.mostrarError('No se pudieron cargar los productos');
      }
    });
  }

  cargarServicios(): void {
    this.loadingServicios = true;
    this.serviciosService.listarServiciosExternos().subscribe({
      next: (servicios) => {
        this.servicios = servicios;
        this.loadingServicios = false;
      },
      error: (error) => {
        console.error('Error al cargar servicios:', error);
        this.loadingServicios = false;
        this.mostrarError('No se pudieron cargar los servicios');
      }
    });
  }



  // Validaciones
  getErrorMessage(fieldName: string): string {
    const field = this.ordenForm.get(fieldName);
    if (field?.errors && field.touched) {
      if (field.errors['required']) return `${this.getFieldLabel(fieldName)} es requerido`;
      if (field.errors['minlength']) return `${this.getFieldLabel(fieldName)} debe tener al menos ${field.errors['minlength'].requiredLength} caracteres`;
      if (field.errors['maxlength']) return `${this.getFieldLabel(fieldName)} debe tener máximo ${field.errors['maxlength'].requiredLength} caracteres`;
      if (field.errors['pattern']) return `${this.getFieldLabel(fieldName)} tiene un formato inválido`;
      if (field.errors['min']) return `${this.getFieldLabel(fieldName)} debe ser mayor a ${field.errors['min'].min}`;
      if (field.errors['fechaPasada']) return 'La fecha límite debe ser futura';
    }
    return '';
  }

  getFieldLabel(fieldName: string): string {
    const labels: { [key: string]: string } = {
      codigo: 'Código',
      fechaLimite: 'Fecha límite',
      presupuesto: 'Presupuesto'
    };
    return labels[fieldName] || fieldName;
  }

  hasError(fieldName: string): boolean {
    const field = this.ordenForm.get(fieldName);
    return !!(field?.errors && field.touched);
  }

  markAllFieldsAsTouched(): void {
    Object.keys(this.ordenForm.controls).forEach(key => {
      this.ordenForm.get(key)?.markAsTouched();
    });
  }

  // Métodos principales
  cancelar(): void {
    if (this.itemsSeleccionados.length > 0) {
      Swal.fire({
        title: '¿Está seguro?',
        text: 'Se perderán todos los datos ingresados',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Sí, cancelar',
        cancelButtonText: 'No, continuar'
      }).then((result) => {
        if (result.isConfirmed) {
          this.router.navigate(['home/compras/ordenCompra/listar']);
        }
      });
    } else {
      this.router.navigate(['home/compras/ordenCompra/listar']);
    }
  }

  crearOrdenCompra(): void {
    // Validar formulario
    if (this.ordenForm.invalid) {
      this.markAllFieldsAsTouched();
      Swal.fire({
        icon: 'error',
        title: 'Formulario inválido',
        text: 'Por favor, complete todos los campos requeridos'
      });
      return;
    }

    // Validar que haya items seleccionados
    if (this.itemsSeleccionados.length === 0) {
      Swal.fire({
        icon: 'error',
        title: 'Sin items',
        text: 'Debe agregar al menos un item a la orden de compra'
      });
      return;
    }

    this.loading = true;
    const formValues = this.ordenForm.value;

    // Transformar fecha al formato YYYY-MM-DD para el backend
    const fecha = new Date(formValues.fechaLimite);
    const fechaLimiteFormatted = `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, '0')}-${String(fecha.getDate()).padStart(2, '0')}`;

    const ordenData: CrearOrdenCompraDto = {
      codigo: formValues.codigo,
      fechaLimite: fechaLimiteFormatted,
      presupuesto: formValues.presupuesto,
      detalle: this.itemsSeleccionados.map(item => ({
        item_id: item.item_id,
        item_tipo: item.item_tipo,
        unidad: item.unidad,
        cantidad: item.cantidad
      }))
    };

    this.ordenCompraService.crearOrdenCompra(ordenData).subscribe({
      next: (response: any) => {
        this.loading = false;
        Swal.fire({
          icon: 'success',
          title: 'Orden creada exitosamente',
          text: `Orden de compra ${ordenData.codigo} creada correctamente`,
          timer: 2000,
          showConfirmButton: false
        }).then(() => {
          this.router.navigate(['home/compras/ordenCompra/listar']);
        });
      },
      error: (error: any) => {
        this.loading = false;
        console.error('Error al crear orden:', error);
        this.mostrarError(error?.error?.message || 'Error al crear la orden de compra');
      }
    });
  }

  // Métodos de gestión de items
  agregarProducto(producto: ListarProductoDto): void {
    const itemExistente = this.itemsSeleccionados.find(
      item => item.item_id === producto.id && item.item_tipo === tipoCompra.PRODUCTO
    );

    if (itemExistente) {
      this.mostrarAdvertencia('Este producto ya está agregado a la orden');
      return;
    }

    const nuevoItem: ItemSeleccionado = {
      item_id: producto.id,
      item_tipo: tipoCompra.PRODUCTO,
      nombre: producto.nombre,
      codigo: producto.codigo,
      unidad: tipoUnidadCompra.UNIDAD,
      cantidad: 1,
      stockDisponible: this.getStockUnidad(producto)
    };

    this.itemsSeleccionados.push(nuevoItem);
    this.mostrarExito(`${producto.nombre} agregado a la orden`);
  }

  agregarServicio(servicio: ListarServicosExternosDto): void {
    const itemExistente = this.itemsSeleccionados.find(
      item => item.item_id === servicio.id && item.item_tipo === tipoCompra.SERVICIO
    );

    if (itemExistente) {
      this.mostrarAdvertencia('Este servicio ya está agregado a la orden');
      return;
    }

    const nuevoItem: ItemSeleccionado = {
      item_id: servicio.id,
      item_tipo: tipoCompra.SERVICIO,
      nombre: servicio.nombre,
      codigo: `SRV-${servicio.id}`,
      unidad: tipoUnidadCompra.HORA,
      cantidad: 1,
      stockDisponible: null
    };

    this.itemsSeleccionados.push(nuevoItem);
    this.mostrarExito(`${servicio.nombre} agregado a la orden`);
  }

  eliminarItem(index: number): void {
    const item = this.itemsSeleccionados[index];
    this.itemsSeleccionados.splice(index, 1);
    this.mostrarInfo(`${item.nombre} eliminado de la orden`);
  }


  // Validaciones
  validarCantidad(item: ItemSeleccionado): boolean {
    if (item.item_tipo === tipoCompra.PRODUCTO && item.stockDisponible) {
      return item.cantidad <= item.stockDisponible;
    }
    return item.cantidad > 0;
  }

  // Métodos de notificaciones
  private mostrarExito(mensaje: string): void {
    Swal.fire({
      icon: 'success',
      title: 'Éxito',
      text: mensaje,
      timer: 1500,
      showConfirmButton: false,
      toast: true,
      position: 'top-end'
    });
  }

  private mostrarError(mensaje: string): void {
    Swal.fire({
      icon: 'error',
      title: 'Error',
      text: mensaje,
      confirmButtonText: 'Aceptar'
    });
  }

  private mostrarAdvertencia(mensaje: string): void {
    Swal.fire({
      icon: 'warning',
      title: 'Advertencia',
      text: mensaje,
      timer: 2000,
      showConfirmButton: false,
      toast: true,
      position: 'top-end'
    });
  }

  private mostrarInfo(mensaje: string): void {
    Swal.fire({
      icon: 'info',
      title: 'Información',
      text: mensaje,
      timer: 1500,
      showConfirmButton: false,
      toast: true,
      position: 'top-end'
    });
  }

  // Métodos adicionales para compatibilidad con el HTML
  get cantidadItems(): number {
    return this.itemsSeleccionados.length;
  }

  actualizarCantidad(index: number, cantidad: number): void {
    if (cantidad > 0) {
      this.itemsSeleccionados[index].cantidad = cantidad;
    }
  }

  actualizarUnidad(index: number, unidad: tipoUnidadCompra): void {
    this.itemsSeleccionados[index].unidad = unidad;
  }

  quitarItem(index: number): void {
    this.eliminarItem(index);
  }

  agregarItem(item: any): void {
    // Determinar si es producto o servicio basado en las propiedades
    if (item.stockPresentacion !== undefined) {
      // Es un producto (tiene stockPresentacion)
      this.agregarProducto(item);
    } else {
      // Es un servicio (no tiene stockPresentacion)
      this.agregarServicio(item);
    }
  }

  get productosFiltrados(): ListarProductoDto[] {
    if (!this.searchProductos.trim()) {
      return this.productos;
    }

    const termino = this.searchProductos.toLowerCase().trim();
    return this.productos.filter(producto =>
      producto.nombre.toLowerCase().includes(termino) ||
      producto.codigo.toLowerCase().includes(termino)
    );
  }

  get serviciosFiltrados(): ListarServicosExternosDto[] {
    if (!this.filtroServicios.trim()) {
      return this.servicios;
    }

    const termino = this.filtroServicios.toLowerCase().trim();
    return this.servicios.filter(servicio =>
      servicio.nombre.toLowerCase().includes(termino) ||
      (servicio.descripcion && servicio.descripcion.toLowerCase().includes(termino))
    );
  }

  // Métodos para obtener stock por presentación
  getStockUnidad(producto: ListarProductoDto): number {
    return producto.stockPresentacion?.find(s => s.presentacion === tipoPresentacion.UNIDAD)?.stock || 0;
  }

  getStockBlister(producto: ListarProductoDto): number {
    return producto.stockPresentacion?.find(s => s.presentacion === tipoPresentacion.BLISTER)?.stock || 0;
  }

  getStockCaja(producto: ListarProductoDto): number {
    return producto.stockPresentacion?.find(s => s.presentacion === tipoPresentacion.CAJA)?.stock || 0;
  }
}

// Interface para los items seleccionados
interface ItemSeleccionado extends AgregarDetalleAOrdenDto {
  nombre: string;
  codigo: string;
  stockDisponible: number | null;
}
