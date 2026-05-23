import { Component, OnInit } from '@angular/core';
import { VentasService } from '../../../services/ventas.service';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { tipoVenta, tipoComprobante, tipoUnidadCompra, tipoDocumento } from '../../../commom/enums/tipos.enum';
import Swal from 'sweetalert2';
import { environment } from '../../../../environments/environment';
import {
  ItemCanasta,
  ClienteSeleccionado,
  EncargadoSeleccionado,
  VentaRequestDTO,
  DetalleVentaDTO,
  ProductoParaAgregar,
  ServicioParaAgregar
} from '../dto/ventas-interfaces.dto';
import { RegistrarVentaDto, RegistrarVentaRapidaDto } from '../dto/venta.envio.dto';
import { ClienteService } from '../../../services/cliente.service';

@Component({
  selector: 'app-registrar-ventas',
  templateUrl: './registrar-ventas.component.html',
  styleUrl: './registrar-ventas.component.css'
})
export class RegistrarVentasComponent implements OnInit{

  // Configuración de serie y numeración
  serieBoleta = environment.serieBoleta;
  serieFactura = environment.serieFactura;
  numeroVenta: number = 0;
  tipoVenta = tipoVenta;

  // Vistas/Secciones disponibles
  vistaActual: 'canasta' | 'productos' | 'servicios' | 'cliente' = 'canasta';

  // Formularios
  ventaForm: FormGroup;
  clienteForm: FormGroup;

  // Datos de la venta
  canasta: ItemCanasta[] = [];
  clienteSeleccionado?: ClienteSeleccionado;
  encargadoVenta?: EncargadoSeleccionado;

  // Estados de la aplicación
  isLoading: boolean = false;

  // Datos del cliente (formulario directo)
  tipoDocumentoCliente: string = 'DNI';
  numeroDocumentoCliente: string = '';
  clienteEncontrado: boolean = false;
  modoManual: boolean = false;
  modoEdicionCliente: boolean = false;
  loadingCliente: boolean = false;
  datosCliente = {
    nombres: '',
  };

  get tipoDocumento() {
    const tipoComprobanteSeleccionado = this.ventaForm?.get('tipoComprobante')?.value;

    // Filtrar según tipo de comprobante
    let tiposPermitidos: string[] = [];

    if (tipoComprobanteSeleccionado === tipoComprobante.BOLETA) {
      // Boleta: DNI, RUC y Carnet de Extranjería
      tiposPermitidos = [tipoDocumento.DNI, tipoDocumento.RUC, tipoDocumento.PASAPORTE];
    } else if (tipoComprobanteSeleccionado === tipoComprobante.FACTURA) {
      // Factura: solo RUC
      tiposPermitidos = [tipoDocumento.RUC];
    } else {
      // Por defecto mostrar todos
      tiposPermitidos = Object.values(tipoDocumento);
    }

    return tiposPermitidos.map(tipo => ({
      value: tipo,
      label: tipo === tipoDocumento.PASAPORTE ? 'Carnet de Extranjería' : tipo
    }));
  }

  get tipoComprobanteOptions() {
    return Object.entries(tipoComprobante).map(([key, value]) => ({
      value: value, // Usar el valor del enum ('Boleta', 'Factura')
      label: value
    }));
  }

  constructor(
    private readonly fb: FormBuilder,
    private readonly ventasService: VentasService,
    private readonly clienteService: ClienteService
  ) {
    this.ventaForm = this.inicializarFormulario();
    this.clienteForm = this.inicializarClienteForm();
  }

  ngOnInit(): void {
    this.obtenerNumeroVenta(tipoComprobante.BOLETA); // Boleta por defecto

    // Inicializar valores por defecto para boleta
    this.ventaForm.patchValue({
      tipoComprobante: tipoComprobante.BOLETA,
      serie: this.serieBoleta
    });

    // No establecer tipo de documento por defecto - que aparezca "Seleccionar..."
    this.tipoDocumentoCliente = '';
  }

  // ==========================================
  // GESTIÓN DE VISTAS/NAVEGACIÓN
  // ==========================================

  cambiarVista(vista: 'canasta' | 'productos' | 'servicios' | 'cliente'): void {
    this.vistaActual = vista;
  }

  volverCanasta(): void {
    this.vistaActual = 'canasta';
  }

  mostrarProductos(): void {
    this.vistaActual = 'productos';
  }

  mostrarServicios(): void {
    this.vistaActual = 'servicios';
  }

  mostrarClientes(): void {
    this.vistaActual = 'cliente';
  }

  // ==========================================
  // GESTIÓN DE LA CANASTA
  // ==========================================

  agregarProductoACanasta(
    producto: ProductoParaAgregar,
    presentacion: string,
    cantidad: number,
    descuentoPorcentaje: number = 0,
    precioConDescuento?: number
  ): void {
    const presentacionData = producto.presentaciones.find(p => p.tipo === presentacion);
    if (!presentacionData) {
      this.showAlert('error', 'Error', 'Presentación no encontrada');
      return;
    }

    // Verificar stock
    if (cantidad > presentacionData.stock) {
      this.showAlert('warning', 'Stock insuficiente', `Solo hay ${presentacionData.stock} unidades disponibles`);
      return;
    }

    // Calcular precio final con descuento
    const precioBase = presentacionData.precio;
    const precioFinal = precioConDescuento || (precioBase - (precioBase * descuentoPorcentaje / 100));
    const subtotalLinea = precioFinal * cantidad;

    // Verificar si ya existe el mismo producto con la misma presentación
    const itemExistente = this.canasta.find(item =>
      item.id === producto.id &&
      item.tipo === 'Producto' &&
      item.unidad === presentacion
    );

    if (itemExistente) {
      // Actualizar cantidad y descuento si no excede el stock
      const nuevaCantidad = itemExistente.cantidad + cantidad;
      if (nuevaCantidad <= presentacionData.stock) {
        itemExistente.cantidad = nuevaCantidad;
        itemExistente.descuento_porcentaje = descuentoPorcentaje;
        itemExistente.precio_unidad = precioFinal;
        itemExistente.subtotal_linea = precioFinal * nuevaCantidad;
        itemExistente.igv_linea = itemExistente.subtotal_linea * 0.18;
      } else {
        this.showAlert('warning', 'Stock insuficiente',
          `Solo puedes agregar ${presentacionData.stock - itemExistente.cantidad} unidades más`);
      }
    } else {
      // Agregar nuevo item
      const nuevoItem: ItemCanasta = {
        id: producto.id,
        nombre: producto.nombre,
        tipo: 'Producto',
        cantidad: cantidad,
        unidad: presentacion,
        precio_unidad: precioFinal,
        descuento_porcentaje: descuentoPorcentaje,
        subtotal_linea: subtotalLinea,
        igv_linea: subtotalLinea * 0.18,
        imagen: producto.imagen,
        categoria: producto.categoria,
        stock: presentacionData.stock
      };

      this.canasta.push(nuevoItem);
    }

    this.volverCanasta();
  }

  agregarServicioACanasta(
    servicio: ServicioParaAgregar,
    cantidad: number = 1,
    descuentoPorcentaje: number = 0,
    precioConDescuento?: number,
    encargadoId?: number
  ): void {
    // Verificar si ya existe el servicio
    const servicioExistente = this.canasta.find(item =>
      item.id === servicio.id && item.tipo === 'Servicio'
    );

    if (servicioExistente) {
      this.showAlert('info', 'Servicio ya agregado',
        `El servicio ${servicio.nombre} ya está en la canasta`);
      return;
    }

    // Calcular precios con descuento
    const precioUnitario = precioConDescuento || servicio.precio;
    const subtotalSinDescuento = servicio.precio * cantidad;
    const montoDescuento = subtotalSinDescuento * (descuentoPorcentaje / 100);
    const subtotalFinal = subtotalSinDescuento - montoDescuento;

    const nuevoItem: ItemCanasta = {
      id: servicio.id,
      nombre: servicio.nombre,
      tipo: tipoVenta.SERVICIO,
      cantidad: cantidad,
      unidad: 'hora',
      precio_unidad: precioUnitario,
      descuento_porcentaje: descuentoPorcentaje,
      subtotal_linea: subtotalFinal,
      igv_linea: subtotalFinal * 0.18,
      encargado_id: encargadoId,
    };

    this.canasta.push(nuevoItem);
    this.volverCanasta();
  }

  eliminarItemCanasta(index: number): void {
    Swal.fire({
      title: '¿Eliminar item?',
      text: '¿Estás seguro de eliminar este item de la canasta?',
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar'
    }).then((result) => {
      if (result.isConfirmed) {
        this.canasta.splice(index, 1);
      }
    });
  }

  actualizarCantidadItem(item: ItemCanasta, nuevaCantidad: number): void {
    if (nuevaCantidad <= 0) {
      const index = this.canasta.indexOf(item);
      this.eliminarItemCanasta(index);
      return;
    }

    // Verificar stock para productos
    if (item.tipo === 'Producto' && item.stock && nuevaCantidad > item.stock) {
      this.showAlert('warning', 'Stock insuficiente',
        `Solo hay ${item.stock} unidades disponibles`);
      return;
    }

    item.cantidad = nuevaCantidad;
    item.subtotal_linea = item.precio_unidad * nuevaCantidad * (1 - item.descuento_porcentaje / 100);
    item.igv_linea = item.subtotal_linea * 0.18;
  }

  aplicarDescuento(item: ItemCanasta, descuentoPorcentaje: number): void {
    item.descuento_porcentaje = Math.max(0, Math.min(100, descuentoPorcentaje));
    const subtotalSinDescuento = item.precio_unidad * item.cantidad;
    const montoDescuento = subtotalSinDescuento * (item.descuento_porcentaje / 100);
    item.subtotal_linea = subtotalSinDescuento - montoDescuento;
    item.igv_linea = item.subtotal_linea * 0.18;
  }

  limpiarCanasta(): void {
    Swal.fire({
      title: '¿Limpiar canasta?',
      text: 'Se eliminarán todos los items de la canasta',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Sí, limpiar',
      cancelButtonText: 'Cancelar'
    }).then((result) => {
      if (result.isConfirmed) {
        this.canasta = [];
        this.clienteSeleccionado = undefined;
        this.encargadoVenta = undefined;
      }
    });
  }

  // ==========================================
  // EVENTOS DE COMPONENTES SELECTORES
  // ==========================================

  onProductoAgregado(data: {
    producto: ProductoParaAgregar,
    presentacion: string,
    cantidad: number,
    descuentoPorcentaje?: number,
    precioUnitario?: number,
    precioConDescuento?: number,
    subtotal?: number
  }): void {
    this.agregarProductoACanasta(
      data.producto,
      data.presentacion,
      data.cantidad,
      data.descuentoPorcentaje || 0,
      data.precioConDescuento || data.precioUnitario || 0
    );
  }

  onServicioAgregado(data: {
    servicio: ServicioParaAgregar,
    cantidad?: number,
    descuentoPorcentaje?: number,
    precioUnitario?: number,
    precioConDescuento?: number,
    subtotal?: number,
    encargadoId?: number
  }): void {
    this.agregarServicioACanasta(
      data.servicio,
      data.cantidad || 1,
      data.descuentoPorcentaje || 0,
      data.precioConDescuento || data.precioUnitario || 0,
      data.encargadoId
    );
  }

  onClienteSeleccionado(cliente: ClienteSeleccionado): void {
    this.clienteSeleccionado = cliente;
    this.volverCanasta();
  }

  onEncargadoVentaSeleccionado(encargado: EncargadoSeleccionado): void {
    this.encargadoVenta = encargado;
  }

  // ==========================================
  // CÁLCULOS
  // ==========================================

  calcularSubtotal(): number {
    return this.canasta.reduce((total, item) => total + item.subtotal_linea, 0);
  }

  calcularIGVTotal(): number {
    return this.canasta.reduce((total, item) => total + item.igv_linea, 0);
  }

  calcularTotal(): number {
    return this.calcularSubtotal() + this.calcularIGVTotal();
  }

  getTotalItems(): number {
    return this.canasta.reduce((total, item) => total + item.cantidad, 0);
  }

  getMontoDescuentoTotal(): number {
    return this.canasta.reduce((total, item) => {
      const subtotalSinDescuento = item.precio_unidad * item.cantidad;
      const montoDescuento = subtotalSinDescuento * (item.descuento_porcentaje / 100);
      return total + montoDescuento;
    }, 0);
  }

  // ==========================================
  // PROCESAR VENTA
  // ==========================================

  procesarVenta(): void {
    if (!this.canasta.length) {
      this.showAlert('warning', 'Canasta vacía', 'Debe agregar al menos un producto o servicio');
      return;
    }

    const numeroDocumento = this.clienteForm.get('numeroDocumento')?.value?.trim();
    const nombreCliente = this.clienteForm.get('nombres')?.value?.trim();

    if (!numeroDocumento) {
      this.showAlert('warning', 'Documento requerido', 'Debe ingresar un número de documento');
      return;
    }

    if (!nombreCliente) {
      this.showAlert('warning', 'Nombre requerido', 'Debe ingresar el nombre del cliente');
      return;
    }

    this.isLoading = true;

    // Crear la estructura exacta del JSON requerido
    const ventaData: VentaRequestDTO = {
      serie: this.ventaForm.get('serie')?.value || this.serieBoleta,
      numero: this.numeroVenta,
      tipoComprobante: this.getComprobanteTexto(),
      cliente: numeroDocumento, // Usar directamente el número de documento
      encargado: this.encargadoVenta?.id || 0, // 0 como valor por defecto si no hay encargado
      detalles: this.canasta.map(item => this.convertirItemADetalle(item))
    };

    console.log('Datos de venta a enviar:', ventaData);

    // Convertir al formato esperado por el backend
    const ventaBackend: RegistrarVentaDto = {
      serie: ventaData.serie,
      numero: ventaData.numero,
      tipoComprobante: this.ventaForm.get('tipoComprobante')?.value,
      cliente: numeroDocumento, // Usar directamente el número de documento
      detalles: ventaData.detalles.map(detalle => ({
        item_id: detalle.item_id,
        item_tipo: detalle.item_tipo === 'Producto' ? tipoVenta.PRODUCTO : tipoVenta.SERVICIO,
        cantidad: detalle.cantidad,
        unidad: this.mapearUnidad(detalle.unidad),
        precio_unidad: detalle.precio_unidad,
        descuento_porcentaje: detalle.descuento_porcentaje,
        descuento_monto: detalle.descuento_monto,
        subtotal_linea: detalle.subtotal_linea,
        igv_linea: detalle.igv_linea
      }))
    };

    this.ventasService.registrarVenta(ventaBackend).subscribe({
      next: (response: {mensaje: string}) => {
        this.isLoading = false;
        Swal.fire({
          icon: 'success',
          title: '¡Venta procesada!',
          text: response.mensaje || 'La venta se ha registrado correctamente',
          confirmButtonText: 'Aceptar'
        }).then(() => {
          this.limpiarCanasta();
          this.obtenerNumeroVenta(this.ventaForm.get('tipoComprobante')?.value || tipoComprobante.BOLETA);
        });
      },
      error: (error: any) => {
        this.isLoading = false;
        console.error('Error al procesar venta:', error);
        this.showAlert('error', 'Error al procesar venta',
          error.error?.message || 'Ha ocurrido un error inesperado');
      }
    });
  }

  private convertirItemADetalle(item: ItemCanasta): DetalleVentaDTO {
    const subtotalSinDescuento = item.precio_unidad * item.cantidad;
    const descuentoMonto = subtotalSinDescuento * (item.descuento_porcentaje / 100);

    return {
      item_id: item.id,
      item_tipo: item.tipo,
      cantidad: item.cantidad,
      unidad: item.unidad,
      precio_unidad: item.precio_unidad,
      descuento_porcentaje: item.descuento_porcentaje,
      descuento_monto: descuentoMonto,
      subtotal_linea: item.subtotal_linea,
      igv_linea: item.igv_linea,
      encargado: item.encargado_id || null
    };
  }

  private getComprobanteTexto(): string {
    return this.ventaForm.get('tipoComprobante')?.value || tipoComprobante.BOLETA;
  }



  private inicializarFormulario(): FormGroup {
    return this.fb.group({
      serie: [this.serieBoleta, Validators.required],
      numero: [this.numeroVenta],
      tipoComprobante: [tipoComprobante.BOLETA, Validators.required],
      observaciones: ['']
    });
  }

  private inicializarClienteForm(): FormGroup {
    return this.fb.group({
      tipoDocumento: [tipoDocumento.DNI, Validators.required],
      numeroDocumento: ['', Validators.required],
      nombres: ['', Validators.required]
    });
  }

  public obtenerNumeroVenta(tipo: string): void {
    this.ventasService.obtenerNumero(tipo).subscribe({
      next: (numero) => {
        this.numeroVenta = numero;
        this.ventaForm.patchValue({ numero });
      },
      error: (error) => {
        this.showAlert('error', 'Error al obtener el número de venta',
          error.error?.message || 'Error desconocido');
      }
    });
  }

  private mapearUnidad(unidad: string): tipoUnidadCompra {
    const mapeoUnidades: {[key: string]: tipoUnidadCompra} = {
      'unidad': tipoUnidadCompra.UNIDAD,
      'caja': tipoUnidadCompra.CAJA,
      'blister': tipoUnidadCompra.BLISTER,
      'hora': tipoUnidadCompra.HORA,
      'dia': tipoUnidadCompra.DIA,
      'mes': tipoUnidadCompra.MES
    };

    return mapeoUnidades[unidad.toLowerCase()] || tipoUnidadCompra.UNIDAD;
  }

  private showAlert(icon: 'success' | 'error' | 'warning' | 'info', title: string, text: string): void {
    Swal.fire({
      icon,
      title,
      text,
      confirmButtonText: 'Aceptar'
    });
  }

  // ========================================
  // MÉTODOS PARA MANEJO DE CLIENTES
  // ========================================

  onTipoDocumentoChange(): void {
    this.numeroDocumentoCliente = '';
    this.limpiarDatosCliente();
  }

  private validarDocumento(tipo: string, documento: string): boolean {
    // Limpiar el documento de espacios y caracteres especiales
    const docLimpio = documento.trim().replace(/\s+/g, '');

    if (tipo === tipoDocumento.DNI || tipo === 'DNI' || tipo === 'dni') {
      return this.validarDNI(docLimpio);
    } else if (tipo === tipoDocumento.RUC || tipo === 'RUC' || tipo === 'ruc') {
      return this.validarRUC(docLimpio);
    } else if (tipo === tipoDocumento.PASAPORTE || tipo === 'PASAPORTE' || tipo === 'pasaporte') {
      return this.validarPasaporte(docLimpio);
    }

    return false;
  }

  private validarDNI(dni: string): boolean {
    // DNI debe tener exactamente 8 dígitos numéricos
    if (!/^\d{8}$/.test(dni)) {
      this.showAlert('error', 'DNI inválido', 'El DNI debe tener exactamente 8 dígitos numéricos');
      return false;
    }

    // Validar que no sean patrones inválidos
    const patronesInvalidos = [
      '00000000', '11111111', '22222222', '33333333', '44444444',
      '55555555', '66666666', '77777777', '88888888', '99999999',
      '12345678', '87654321'
    ];

    if (patronesInvalidos.includes(dni)) {
      this.showAlert('error', 'DNI inválido', 'El DNI ingresado no es válido');
      return false;
    }

    return true;
  }

  private validarRUC(ruc: string): boolean {
    console.log('Validando RUC:', ruc);

    // RUC debe tener exactamente 11 dígitos numéricos
    if (!/^\d{11}$/.test(ruc)) {
      console.log('RUC falló validación de 11 dígitos');
      this.showAlert('error', 'RUC inválido', 'El RUC debe tener exactamente 11 dígitos numéricos');
      return false;
    }

    // Validar que no sean todos ceros
    if (ruc === '00000000000') {
      console.log('RUC es todos ceros');
      this.showAlert('error', 'RUC inválido', 'El RUC no puede ser todos ceros');
      return false;
    }

    // Validación básica de prefijos (más permisiva para testing)
    const prefijo = ruc.substring(0, 2);
    console.log('Prefijo del RUC:', prefijo);

    // Ser más permisivo con los prefijos por ahora
    if (prefijo === '00' || prefijo === '01') {
      console.log('RUC con prefijo inválido:', prefijo);
      this.showAlert('error', 'RUC inválido', 'El prefijo del RUC no es válido');
      return false;
    }

    console.log('RUC validado correctamente');
    return true;
  }

  private validarPasaporte(pasaporte: string): boolean {
    // Pasaporte/Carnet de Extranjería debe tener entre 6 y 12 caracteres alfanuméricos
    if (!/^[A-Za-z0-9]{6,12}$/.test(pasaporte)) {
      this.showAlert('error', 'Documento inválido',
        'El Carnet de Extranjería debe tener entre 6 y 12 caracteres alfanuméricos');
      return false;
    }

    return true;
  }

  // Método para validación en tiempo real mientras el usuario escribe
  onNumeroDocumentoChange(): void {
    const documento = this.clienteForm.get('numeroDocumento')?.value;
    const tipoDocumento = this.clienteForm.get('tipoDocumento')?.value;

    if (!documento || !tipoDocumento) {
      return;
    }

    let documentoLimpio = documento;

    // Aplicar filtros específicos según el tipo de documento
    if (tipoDocumento === 'dni' || tipoDocumento === 'DNI') {
      // Solo permitir números para DNI, máximo 8 dígitos
      documentoLimpio = documento.replace(/\D/g, '').substring(0, 8);
    } else if (tipoDocumento === 'ruc' || tipoDocumento === 'RUC') {
      // Solo permitir números para RUC, máximo 11 dígitos
      documentoLimpio = documento.replace(/\D/g, '').substring(0, 11);
    } else if (tipoDocumento === 'pasaporte' || tipoDocumento === 'PASAPORTE') {
      // Solo permitir alfanuméricos para pasaporte, máximo 12 caracteres
      documentoLimpio = documento.replace(/[^A-Za-z0-9]/g, '').substring(0, 12);
    }

    // Actualizar el campo si el valor cambió
    if (documento !== documentoLimpio) {
      this.clienteForm.patchValue({
        numeroDocumento: documentoLimpio
      });
    }

    // Limpiar estados de cliente al cambiar el documento
    this.clienteEncontrado = false;
    this.clienteSeleccionado = undefined;
    this.modoEdicionCliente = false;
  }

  buscarClientePorDocumento(tipo: string, documento: string): void {
    if (!documento?.trim()) {
      this.showAlert('warning', 'Documento requerido', 'Por favor ingrese un número de documento');
      return;
    }

    // Validar formato específico según el tipo de documento
    if (!this.validarDocumento(tipo, documento)) {
      return;
    }

    this.loadingCliente = true;
    this.clienteEncontrado = false;
    this.modoEdicionCliente = false;

    this.clienteService.obtenerClientePorDoc(documento, tipo).subscribe({
      next: (response) => {
        this.loadingCliente = false;

        if (response && typeof response === 'object' && response.nombre) {
          this.clienteEncontrado = true;

          this.clienteForm.patchValue({
            nombres: response.nombre
          });

          // Crear el cliente seleccionado
          this.clienteSeleccionado = {
            id: 0, // ID temporal - se podría obtener del servicio si está disponible
            nombres: response.nombre,
            apellidos: '', // El servicio solo devuelve nombre completo
            tipoDocumento: tipo,
            numeroDocumento: documento,
            documento: documento
          };

          this.showAlert('success', 'Cliente encontrado',
            `Cliente ${response.nombre} cargado correctamente`);
        } else {
          this.clienteNoEncontrado('Cliente no encontrado en el sistema');
        }
      },
      error: (error) => {
        this.loadingCliente = false;
        console.error('Error consultando cliente:', error);

        // Manejo de diferentes tipos de error
        if (error?.status === 404 || error?.status === 0) {
          // Error 404 o sin conexión - cliente no encontrado
          this.clienteNoEncontrado('Cliente no registrado en el sistema');
        } else if (error?.status === 500) {
          // Error del servidor
          this.clienteNoEncontrado('Error en el servidor. Intente nuevamente');
        } else if (error?.error?.message) {
          // Error con mensaje específico
          this.clienteNoEncontrado(`Error: ${error.error.message}`);
        } else {
          // Error genérico
          this.clienteNoEncontrado('Error al consultar cliente. Verifique su conexión');
        }
      }
    });
  }

  // Buscar cliente usando el tipo de documento seleccionado en el formulario
  buscarClientePorNumeroDocumento(): void {
    const documento = this.clienteForm.get('numeroDocumento')?.value?.trim();
    const tipoDocumentoSeleccionado = this.clienteForm.get('tipoDocumento')?.value;

    if (!documento) {
      this.showAlert('warning', 'Documento requerido', 'Por favor ingrese un número de documento');
      return;
    }

    if (!tipoDocumentoSeleccionado) {
      this.showAlert('warning', 'Tipo de documento requerido', 'Por favor seleccione el tipo de documento');
      return;
    }

    // Usar el método existente con el tipo de documento seleccionado
    this.buscarClientePorDocumento(tipoDocumentoSeleccionado, documento);
  }

  getMaxLengthForDocumento(tipoDocumento: string): number {
    switch (tipoDocumento) {
      case 'dni':
      case 'DNI':
        return 8;
      case 'ruc':
      case 'RUC':
        return 11;
      case 'pasaporte':
      case 'PASAPORTE':
        return 12;
      default:
        return 20; // Por defecto
    }
  }

  habilitarModoManual(): void {
    this.modoManual = true;
    this.limpiarDatosCliente();
  }

  toggleModoManual(): void {
    this.modoManual = !this.modoManual;
    if (!this.modoManual && this.clienteEncontrado) {
      // Restaurar datos encontrados
      // Aquí cargarías los datos del cliente encontrado
    }
  }

  private limpiarDatosCliente(): void {
    this.datosCliente = {
      nombres: '',
    };
    this.clienteEncontrado = false;
  }

  onTipoComprobanteChange(): void {
    const tipoComprobanteSeleccionado = this.ventaForm.get('tipoComprobante')?.value;

    if (tipoComprobanteSeleccionado === tipoComprobante.BOLETA) {
      // Boleta - permite cualquier documento, por defecto DNI
      this.ventaForm.patchValue({
        serie: this.serieBoleta
      });
      this.clienteForm.patchValue({
        tipoDocumento: tipoDocumento.DNI,
        numeroDocumento: '',
        nombres: ''
      });
    } else if (tipoComprobanteSeleccionado === tipoComprobante.FACTURA) {
      // Factura - solo RUC
      this.ventaForm.patchValue({
        serie: this.serieFactura
      });
      this.clienteForm.patchValue({
        tipoDocumento: tipoDocumento.RUC,
        numeroDocumento: '',
        nombres: ''
      });
    }

    // Limpiar estado de cliente
    this.clienteSeleccionado = undefined;
    this.clienteEncontrado = false;
    this.modoEdicionCliente = false;

    // Obtener nuevo número según el tipo
    this.obtenerNumeroVenta(tipoComprobanteSeleccionado);
  }

  // ========================================
  // MÉTODOS PARA NUEVO FORMATO DE CLIENTE
  // ========================================

  onTipoDocumentoClienteChange(): void {
    // Limpiar todos los campos relacionados al cliente
    this.clienteForm.patchValue({
      numeroDocumento: '',
      nombres: ''
    });

    // Limpiar todos los estados
    this.clienteEncontrado = false;
    this.modoEdicionCliente = false;
    this.clienteSeleccionado = undefined;
    this.loadingCliente = false;

    // Limpiar datos del cliente (variables adicionales)
    this.numeroDocumentoCliente = '';
    this.limpiarDatosCliente();
  }


  private clienteNoEncontrado(mensaje: string): void {
    this.showAlert('info', 'Cliente no registrado', mensaje + '. Puede ingresar los datos manualmente.');
    this.modoEdicionCliente = true;
    this.clienteForm.patchValue({
      nombres: ''
    });
  }

  // ========================================
  // MÉTODO PARA VENTA RÁPIDA
  // ========================================

  procesarVentaRapida(): void {
    if (this.canasta.length === 0) {
      this.showAlert('warning', 'Canasta vacía', 'Agregue productos o servicios antes de procesar la venta rápida.');
      return;
    }

    Swal.fire({
      title: '¿Procesar Venta Rápida?',
      text: 'Se procesará la venta sin datos de cliente',
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Sí, procesar',
      cancelButtonText: 'Cancelar'
    }).then((result) => {
      if (result.isConfirmed) {
        this.ejecutarVentaRapida();
      }
    });
  }

  private ejecutarVentaRapida(): void {
    this.isLoading = true;

    // Mapear el tipo de comprobante a los valores del enum del backend
    const tipoComprobanteValue = this.ventaForm.get('tipoComprobante')?.value;
    let tipoComprobanteBackend = tipoComprobanteValue;

    if (tipoComprobanteValue === 'boleta') {
      tipoComprobanteBackend = 'Boleta';
    } else if (tipoComprobanteValue === 'factura') {
      tipoComprobanteBackend = 'Factura';
    }

    const ventaRapidaData: RegistrarVentaRapidaDto = {
      serie: this.ventaForm.get('serie')?.value,
      numero: this.ventaForm.get('numero')?.value,
      tipoComprobante: tipoComprobanteBackend,
      detalles: this.canasta.map(item => ({
        item_id: item.id,
        item_tipo: item.tipo === 'Producto' ? tipoVenta.PRODUCTO : tipoVenta.SERVICIO,
        cantidad: item.cantidad,
        unidad: this.mapearUnidad(item.unidad),
        precio_unidad: item.precio_unidad,
        descuento_porcentaje: item.descuento_porcentaje,
        descuento_monto: 0, // Campo calculado
        subtotal_linea: item.subtotal_linea,
        igv_linea: item.igv_linea
      }))
    };

    this.ventasService.registrarVentaRapida(ventaRapidaData).subscribe({
      next: (response) => {
        this.isLoading = false;
        Swal.fire({
          title: '¡Venta Registrada!',
          text: response.mensaje,
          icon: 'success',
          confirmButtonText: 'Continuar'
        }).then(() => {
          this.limpiarFormulario();
        });
      },
      error: (error) => {
        this.isLoading = false;
        console.error('Error al registrar venta rápida:', error);
        this.showAlert('error', 'Error', error?.error?.message || 'No se pudo registrar la venta rápida');
      }
    });
  }

  private limpiarFormulario(): void {
    // Limpiar canasta
    this.canasta = [];

    // Limpiar formulario de venta
    this.ventaForm.patchValue({
      serie: this.serieBoleta,
      numero: 1,
      tipoComprobante: 'boleta'
    });

    // Limpiar datos de cliente
    this.clienteForm.patchValue({
      tipoDocumento: 'dni',
      numeroDocumento: '',
      nombres: ''
    });

    // Reiniciar estados
    this.clienteSeleccionado = undefined;
    this.clienteEncontrado = false;
    this.modoEdicionCliente = false;
    this.modoManual = false;
    this.loadingCliente = false;

    // Obtener nuevo número de venta
    this.obtenerNumeroVenta('boleta');
  }
}
