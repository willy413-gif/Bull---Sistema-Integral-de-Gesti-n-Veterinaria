import { Component, OnInit } from '@angular/core';
import { OrdenCompraServiceService } from '../../../services/orden-compra-service.service';
import { ListarOrdenCompraDto } from '../dto/compras.respuestas.dto';
import Swal from 'sweetalert2';
import { estadoOrdenCompra } from '../../../commom/enums/estados.enum';
import { Router } from '@angular/router';
import { ActualizarCompraDto } from '../dto/compras.envios.dto';
import { OrdenCompraModel } from '../../../commom/pdf-modelos/orden-compra.model';
import { PdfPreviewService } from '../../../services/pdf-preview.service';

@Component({
  selector: 'app-listar-orden-compra',
  templateUrl: './listar-orden-compra.component.html',
  styleUrls: ['./listar-orden-compra.component.css']
})
export class ListarOrdenCompraComponent implements OnInit {
 // Datos
  ordenData: ListarOrdenCompraDto[] = [];
  ordenesFiltrados: ListarOrdenCompraDto[] = [];

  // Estados de carga
  loadingData = false;
  loadingTable = false;

  // Filtros
  terminoBusqueda = '';
  estadoFiltro = 'todos';

  estadosDisponibles = [
      { value: 'todos', label: 'Todos los estados' },
        ...Object.values(estadoOrdenCompra).map(estado => ({
        value: estado,
        label: estado.charAt(0).toUpperCase() + estado.slice(1).toLowerCase()
      }))
  ];


  // Modal para agregar almacén
  modalAlmacen = {
    visible: false,
    loading: false
  };

  // Modal para actualizar orden
  modalActualizar = {
    visible: false,
    loading: false,
    ordenSeleccionada: null as ListarOrdenCompraDto | null,
    fechaLimite: '',
    presupuesto: 0
  };



  // Estados disponibles para el select
  estadosAlmacen = Object.values(estadoOrdenCompra);

  // Propiedades computadas para filtros
  get totalOrdenesFiltrados(): number {
    return this.ordenesFiltrados?.length || 0;
  }

  get tieneFiltroActivo(): boolean {
    return this.tieneEstadoFiltroActivo || this.tieneBusquedaActiva;
  }

  get tieneEstadoFiltroActivo(): boolean {
    return this.estadoFiltro !== 'todos';
  }

  get tieneBusquedaActiva(): boolean {
    return this.terminoBusqueda.trim().length > 0;
  }

  constructor(
    private ordenCompra: OrdenCompraServiceService,
    private router: Router,
    private pdfPreviewService: PdfPreviewService
  ) { }

  // Método para obtener la clase de color de la fecha
  getClaseColorFecha(fechaLimite: Date | string): string {
    const fecha = new Date(fechaLimite);
    const hoy = new Date();
    const diferenciaTiempo = fecha.getTime() - hoy.getTime();
    const diasRestantes = Math.ceil(diferenciaTiempo / (1000 * 3600 * 24));

    if (diasRestantes < 0) {
      return 'fecha-vencida'; // Ya pasó la fecha
    } else if (diasRestantes <= 7) {
      return 'fecha-urgente'; // Falta una semana o menos
    } else {
      return 'fecha-normal'; // Más de una semana
    }
  }

  ngOnInit(): void {
    this.ListarOrdenes();
  }

  // Métodos principales
  ListarOrdenes(): void {
    this.loadingData = true;
    this.ordenCompra.getOrdenesCompra().subscribe({
      next: (data) => {
        this.ordenData = data;
        this.ordenesFiltrados = [...this.ordenData];
        this.filtrarOrdenes();
        this.loadingData = false;
        console.log('Órdenes cargadas:', data);
      },
      error: (error) => {
        console.error('Error al cargar órdenes:', error);
        this.loadingData = false;
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: error?.error?.message || 'No se pudo cargar las órdenes de compra. Por favor, inténtalo de nuevo.',
          confirmButtonText: 'Aceptar'
        });
      }
    });
  }



  actualizarOrden(ordenId: number, ordenData: ActualizarCompraDto): void {
    this.ordenCompra.actualizarOrdenCompra(ordenId, ordenData).subscribe({
      next: (data) => {
        Swal.fire({
          icon: 'success',
          title: 'Orden Actualizada',
          text: data.mensaje,
          confirmButtonText: 'Aceptar'
        });
        this.ListarOrdenes();
      },
      error: (error) => {
        console.error('Error al actualizar orden:', error);
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: error?.error?.message || 'No se pudo actualizar la orden. Por favor, inténtalo de nuevo.',
          confirmButtonText: 'Aceptar'
        });
      }
    });
  }

  // Método para recargar solo la tabla sin parpadeo
  recargarTabla(): void {
    this.loadingTable = true;
    this.ordenCompra.getOrdenesCompra().subscribe({
      next: (data) => {
        this.ordenData = data;
        this.filtrarOrdenes();
        this.loadingTable = false;
        console.log('Tabla recargada:', data);

        // Mostrar notificación de éxito
        Swal.fire({
          icon: 'success',
          title: 'Actualizado',
          text: 'La tabla se ha actualizado correctamente',
          timer: 1500,
          showConfirmButton: false,
          toast: true,
          position: 'top-end'
        });
      },
      error: (error) => {
        console.error('Error al recargar órdenes:', error);
        this.loadingTable = false;
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: error?.error?.message,
          confirmButtonText: 'Aceptar'
        });
      }
    });
  }

  // Métodos de filtrado
  filtrarOrdenes(): void {
    let ordenesFiltrados = [...this.ordenData];

    // Filtrar por estado
    if (this.estadoFiltro != 'todos') {
      ordenesFiltrados = ordenesFiltrados.filter(orden =>
        orden.estado.toLowerCase() === this.estadoFiltro.toLowerCase()
      );
    }

    // Filtrar por búsqueda de texto
    if (this.terminoBusqueda.trim()) {
      const termino = this.terminoBusqueda.toLowerCase().trim();
      ordenesFiltrados = ordenesFiltrados.filter(orden =>
        orden.codigo.toLowerCase().includes(termino) ||
        orden.id.toString().includes(termino)
      );
    }

    this.ordenesFiltrados = ordenesFiltrados;
  }

  onEstadoFiltroChange(): void {
    this.filtrarOrdenes();
  }

  limpiarBusqueda(): void {
    this.terminoBusqueda = '';
    this.filtrarOrdenes();
  }

  limpiarTodosFiltros(): void {
    this.terminoBusqueda = '';
    this.estadoFiltro = 'todos';
    this.filtrarOrdenes();
  }

 

  verDetalles(orden: ListarOrdenCompraDto){
    this.router.navigate(['/home/compras/detalleCompra/listar', orden.id],{
      state: { orden: orden }
    });
  }

  // ======= MÉTODOS PARA MODAL DE ACTUALIZACIÓN =======

  abrirModalActualizar(orden: ListarOrdenCompraDto): void {
    this.modalActualizar.ordenSeleccionada = orden;
    this.modalActualizar.fechaLimite = this.formatearFechaParaInput(orden.fechaLimite);
    this.modalActualizar.presupuesto = orden.presupuesto;
    this.modalActualizar.visible = true;
  }

  cerrarModalActualizar(): void {
    this.modalActualizar.visible = false;
    this.modalActualizar.ordenSeleccionada = null;
    this.modalActualizar.fechaLimite = '';
    this.modalActualizar.presupuesto = 0;
    this.modalActualizar.loading = false;
  }

  confirmarActualizacion(): void {
    if (!this.modalActualizar.ordenSeleccionada || !this.modalActualizar.fechaLimite || this.modalActualizar.presupuesto <= 0) {
      Swal.fire({
        title: 'Error de validación',
        text: 'Por favor, complete todos los campos correctamente',
        icon: 'error',
        confirmButtonColor: '#ef4444'
      });
      return;
    }

    this.modalActualizar.loading = true;

    const datosActualizar: ActualizarCompraDto = {
      fechaLimite: this.modalActualizar.fechaLimite,
      presupuesto: parseFloat(Number(this.modalActualizar.presupuesto).toFixed(2))
    };

    this.ordenCompra.actualizarOrdenCompra(this.modalActualizar.ordenSeleccionada.id, datosActualizar)
      .subscribe({
        next: (response: any) => {
          Swal.fire({
            title: '¡Éxito!',
            text: 'Orden de compra actualizada correctamente',
            icon: 'success',
            confirmButtonColor: '#3b82f6'
          });
          this.cerrarModalActualizar();
          this.ListarOrdenes(); // Recargar la lista
        },
        error: (error: any) => {
          console.error('Error al actualizar orden:', error);
          Swal.fire({
            title: 'Error',
            text: error?.error?.message || "no se puede actulisar, las ordenes solo se pueden actualizar si estan en estado 'PENDIENTE'",
            icon: 'error',
            confirmButtonColor: '#ef4444'
          });
          this.modalActualizar.loading = false;
        }
      });
  }

  private formatearFechaParaInput(fecha: string | Date): string {
    let fechaObj: Date;

    if (typeof fecha === 'string') {
      // Si es string, asumimos formato ISO y evitamos problemas de zona horaria
      const fechaParts = fecha.split('T')[0]; // Tomamos solo la parte de fecha (YYYY-MM-DD)
      if (fechaParts.includes('-')) {
        return fechaParts; // Ya está en formato correcto
      }
      fechaObj = new Date(fecha);
    } else {
      fechaObj = fecha;
    }

    // Usar métodos locales para evitar problemas de zona horaria
    const year = fechaObj.getFullYear();
    const month = String(fechaObj.getMonth() + 1).padStart(2, '0');
    const day = String(fechaObj.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  // Método para previsualizar PDF de orden de compra
  imprimirOrdenCompra(orden: ListarOrdenCompraDto): void {
    Swal.fire({
      title: 'Generando PDF...',
      text: 'Por favor espere mientras se genera el documento',
      allowOutsideClick: false,
      didOpen: () => {
        Swal.showLoading();
      }
    });

    this.ordenCompra.obtenerOrdenCompraPdf(orden.id).subscribe({
      next: (ordenCompleta) => {
        try {
          Swal.close();

          // Generar PDF y mostrarlo en el visor nativo del navegador
          const pdf = OrdenCompraModel.generarOrdenCompraPDF(ordenCompleta);
          const filename = `orden-compra-${ordenCompleta.codigo.toLowerCase()}.pdf`;
          const title = `Orden de Compra ${ordenCompleta.codigo}`;

          // Usar el servicio de previsualización para abrir en nueva pestaña
          this.pdfPreviewService.showPreview(pdf, filename, title);

        } catch (error) {
          console.error('Error al generar PDF:', error);
          Swal.fire({
            title: 'Error',
            text: 'Error al generar el PDF. Por favor, inténtelo de nuevo.',
            icon: 'error',
            confirmButtonColor: '#ef4444'
          });
        }
      },
      error: (error) => {
        console.error('Error al obtener datos para PDF:', error);
        Swal.fire({
          title: 'Error',
          text: error?.error?.message || 'Error al obtener los datos de la orden. Por favor, inténtelo de nuevo.',
          icon: 'error',
          confirmButtonColor: '#ef4444'
        });
      }
    });
  }



}
