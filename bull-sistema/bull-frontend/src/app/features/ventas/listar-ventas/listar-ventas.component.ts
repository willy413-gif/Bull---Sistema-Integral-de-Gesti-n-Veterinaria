import { Component, OnInit } from '@angular/core';
import { VentasService } from '../../../services/ventas.service';
import { VentaListDto, ventaPdf } from '../dto/venta.respuestas.dto';
import { estadoVenta, estadoComprobante } from '../../../commom/enums/estados.enum';
import { tipoComprobante } from '../../../commom/enums/tipos.enum';
import Swal from 'sweetalert2';
import { Router } from '@angular/router';
import { PdfService } from '../../../services/pdf.service';
import { PdfPreviewService } from '../../../services/pdf-preview.service';

@Component({
  selector: 'app-listar-ventas',
  templateUrl: './listar-ventas.component.html',
  styleUrl: './listar-ventas.component.css'
})
export class ListarVentasComponent implements OnInit {
  // Datos
  ventas: VentaListDto[] = [];
  ventasFiltradas: VentaListDto[] = [];
  ventalistaPdf: ventaPdf[] = [];

  // Estados
  loading = false;
  searchTerm = '';
  filtroEstado = 'todos';
  filtroTipoComprobante = 'todos';
  filtroFacturacion = 'todos';
  initialized = false; // Flag para evitar inicialización múltiple
  lastLoadTime = 0; // Timestamp de última carga
  cacheValidTime = 10000; // Cache válido por 10 segundos (más responsivo)

  // Paginación simple
  currentPage = 1;
  itemsPerPage = 10;

  // Opciones de filtros
  estadosDisponibles = [
    { value: 'todos', label: 'Todos los estados' },
    ...Object.values(estadoVenta).map(estado => ({
      value: estado,
      label: estado.charAt(0).toUpperCase() + estado.slice(1).toLowerCase()
    }))
  ];

  tiposComprobanteDisponibles = [
    { value: 'todos', label: 'Todos los tipos' },
    ...Object.values(tipoComprobante).map(tipo => ({
      value: tipo,
      label: tipo
    }))
  ];

  estadosFacturacionDisponibles = [
    { value: 'todos', label: 'Todos los estados de facturación' },
    ...Object.values(estadoComprobante).map(estado => ({
      value: estado,
      label: estado
    }))
  ];

  constructor(
    private router: Router,
    private ventasService: VentasService,
    private pdfService: PdfService,
    private pdfPreviewService: PdfPreviewService
  ) {
  }

  ngOnInit(): void {
    // Evitar inicialización múltiple
    if (this.initialized) {
      return;
    }

    this.initialized = true;
    this.cargarVentas();
  }

  cargarVentas(forzar: boolean = false): void {
    // Si ya está cargando, no hacer nueva petición
    if (this.loading) {
      return;
    }

    // Verificar cache si no es forzado
    const ahora = Date.now();
    const tiempoTranscurrido = this.lastLoadTime > 0 ? (ahora - this.lastLoadTime) : 0;
    const cacheValido = tiempoTranscurrido < this.cacheValidTime && this.ventas.length > 0;

    if (!forzar && cacheValido) {
      this.aplicarFiltros();
      return;
    }

    this.loading = true;

    // Solo resetear si es nueva carga
    if (forzar || this.ventas.length === 0) {
      this.ventas = [];
      this.ventasFiltradas = [];
    }

    this.ventasService.listarVentas().subscribe({
      next: (data) => {
        if (Array.isArray(data)) {
          this.ventas = data;
          this.lastLoadTime = Date.now();
        } else {
          console.error('Los datos recibidos no son un array:', data);
          this.ventas = [];
        }

        this.aplicarFiltros();
        this.loading = false;
      },
      error: (error) => {
        console.error('Error al cargar ventas:', error);

        let mensajeError = 'Error al cargar ventas';
        if (error?.message && error.message.includes('tiempo')) {
          mensajeError = 'La consulta está tomando demasiado tiempo. Verifica la conexión.';
        } else if (error?.status === 0) {
          mensajeError = 'No se puede conectar con el servidor. Verifica tu conexión.';
        } else if (error?.error?.message) {
          mensajeError = error.error.message;
        }

        this.showAlert('error', 'Error', mensajeError);
        this.loading = false;
        this.ventas = [];
        this.ventasFiltradas = [];
      }
    });
  }

  // Método para cambiar estado de venta
  async cambiarEstado(venta: VentaListDto): Promise<void> {
    const estadosDisponibles = {
      [estadoVenta.PENDIENTE]: 'Pendiente',
      [estadoVenta.ATENDIDA]: 'Atendida',
      [estadoVenta.CANCELADA]: 'Cancelada',
    };

    const inputOptions: Record<string, string> = {};
    Object.entries(estadosDisponibles).forEach(([key, value]) => {
      inputOptions[key] = value;
    });

    const { value: nuevoEstado } = await Swal.fire({
      title: 'Cambiar estado de la venta',
      text: `Selecciona el nuevo estado para la venta ${venta.serie}-${venta.numero}`,
      input: 'select',
      inputOptions: inputOptions,
      inputValue: venta.estado,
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

    if (nuevoEstado && nuevoEstado !== venta.estado) {
      // Aquí puedes implementar el servicio para cambiar el estado
      this.showAlert('success', 'Estado actualizado', `El estado de la venta ha sido cambiado a ${estadosDisponibles[nuevoEstado as keyof typeof estadosDisponibles]}`);
      this.cargarVentas(true); // Forzar nueva carga después de cambio
    }
  }

  aplicarFiltros(): void {
    // Verificar si hay datos para filtrar
    if (!this.ventas || this.ventas.length === 0) {
      this.ventasFiltradas = [];
      return;
    }

    try {
      let resultado = [...this.ventas];

      // Filtrar por búsqueda
      if (this.searchTerm && this.searchTerm.trim()) {
        const term = this.searchTerm.toLowerCase().trim();
        resultado = resultado.filter(venta =>
          (venta.clienteNombre && venta.clienteNombre.toLowerCase().includes(term)) ||
          (venta.encargadoNombre && venta.encargadoNombre.toLowerCase().includes(term)) ||
          (venta.serie && venta.serie.toLowerCase().includes(term)) ||
          (venta.numero && venta.numero.toString().includes(term))
        );
      }

      // Filtrar por estado
      if (this.filtroEstado && this.filtroEstado !== 'todos') {
        resultado = resultado.filter(venta => {
          if (!venta.estado) return false;
          const ventaEstado = venta.estado.toLowerCase();
          const filtroEstadoLower = this.filtroEstado.toLowerCase();
          return ventaEstado === filtroEstadoLower;
        });
      }

      // Filtrar por tipo de comprobante
      if (this.filtroTipoComprobante && this.filtroTipoComprobante !== 'todos') {
        resultado = resultado.filter(venta =>
          venta.tipoComprobante === this.filtroTipoComprobante
        );
      }

      // Filtrar por estado de facturación
      if (this.filtroFacturacion && this.filtroFacturacion !== 'todos') {
        resultado = resultado.filter(venta =>
          venta.facturacion === this.filtroFacturacion
        );
      }

      this.ventasFiltradas = resultado;

    } catch (error) {
      console.error('Error al aplicar filtros:', error);
      this.ventasFiltradas = [...this.ventas]; // Fallback: mostrar todas las ventas
    }
  }

  onSearchChange(): void {
    this.aplicarFiltros();
  }

  onFiltroChange(): void {
    this.aplicarFiltros();
  }

  // Métodos de acciones
  nuevaVenta(): void {
    this.router.navigate(['/home/ventas/registrar']);
  }

  verDetalle(venta: VentaListDto): void {
    this.router.navigate([`/home/ventas/detalle`, venta.id], {
      state: { venta: venta }
    });
  }

  imprimirComprobante(venta: VentaListDto): void {
    // Mostrar loading
    Swal.fire({
      title: 'Generando previsualización...',
      text: 'Por favor espera',
      allowOutsideClick: false,
      didOpen: () => {
        Swal.showLoading();
      }
    });

    // Obtener datos del backend y mostrar previsualización
    this.ventasService.generarPdf(venta.id).subscribe({
      next: (dataPdf: ventaPdf) => {
        try {
          Swal.close();

          // Generar PDF y mostrarlo en el visor nativo del navegador
          const pdf = this.pdfService.generarComprobantePDFParaPrevizalizacion(dataPdf);
          const filename = `comprobante_${dataPdf.serie}_${dataPdf.numero}.pdf`;
          const title = `${dataPdf.tipoComprobante} ${dataPdf.serie}-${dataPdf.numero}`;

          // Usar el servicio de previsualización para abrir en nueva pestaña
          this.pdfPreviewService.showPreview(pdf, filename, title);

        } catch (error) {
          console.error('Error al generar previsualización:', error);
          Swal.fire({
            icon: 'error',
            title: 'Error',
            text: 'Hubo un error al generar la previsualización'
          });
        }
      },
      error: (error) => {
        Swal.close();
        console.error('Error al obtener datos para PDF:', error);
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: 'No se pudo obtener los datos del comprobante'
        });
      }
    });
  }

  actualizarDatos(): void {
    if (this.loading) {
      this.showAlert('info', 'Información', 'Ya hay una actualización en proceso');
      return;
    }

    this.cargarVentas(true); // Siempre recargar cuando se presiona el botón
  }

  // Método auxiliar para mostrar alertas
  private showAlert(icon: 'success' | 'error' | 'warning' | 'info', title: string, text: string): void {
    Swal.fire({
      icon,
      title,
      text,
      timer: 2000,
      showConfirmButton: false
    });
  }

  // Getters
  get totalVentas(): number {
    return this.ventas.length;
  }

  get totalFiltradas(): number {
    return this.ventasFiltradas.length;
  }

  get ventasPaginadas(): VentaListDto[] {
    const startIndex = (this.currentPage - 1) * this.itemsPerPage;
    const endIndex = startIndex + this.itemsPerPage;
    return this.ventasFiltradas.slice(startIndex, endIndex);
  }

  get totalVentasValor(): number {
    return this.ventasFiltradas.reduce((total, venta) => {
      const precio = typeof venta.precioTotal === 'string' ? parseFloat(venta.precioTotal) : venta.precioTotal;
      return total + (isNaN(precio) ? 0 : precio);
    }, 0);
  }

  // Método para limpiar filtros
  limpiarFiltros(): void {
    this.searchTerm = '';
    this.filtroEstado = 'todos';
    this.filtroTipoComprobante = 'todos';
    this.filtroFacturacion = 'todos';
    this.aplicarFiltros();
  }

  // Método para verificar si hay filtros activos
  hayFiltrosActivos(): boolean {
    return !!(this.searchTerm.trim() ||
             this.filtroEstado !== 'todos' ||
             this.filtroTipoComprobante !== 'todos' ||
             this.filtroFacturacion !== 'todos');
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

    if (this.filtroTipoComprobante && this.filtroTipoComprobante !== 'todos') {
      filtros.push(`Tipo: ${this.filtroTipoComprobante}`);
    }

    if (this.filtroFacturacion && this.filtroFacturacion !== 'todos') {
      filtros.push(`Facturación: ${this.filtroFacturacion}`);
    }

    return filtros;
  }

  // Método para obtener el nombre del cliente o mostrar "Venta Rápida"
  obtenerNombreCliente(venta: VentaListDto): string {
    if (!venta.clienteNombre || venta.clienteNombre.trim() === '' || venta.clienteNombre === null) {
      return 'Venta Rápida';
    }
    return venta.clienteNombre;
  }

}
