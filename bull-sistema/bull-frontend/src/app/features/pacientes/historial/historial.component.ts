import { Component, OnInit } from '@angular/core';
import { HistorialService } from '../../../services/historial.service';
import { listarHistorialDto, ListarTratamientoVigenteDto, resumenDetalleHistorial } from '../dto/paciente.respuestas.dto';
import { ActivatedRoute, Router } from '@angular/router';
import { estadoCita } from '../../../commom/enums/estados.enum';
import Swal from 'sweetalert2';
import { TratamientoService } from '../../../services/tratamiento.service';
import { CitasService } from '../../../services/citas.service';
import { PdfPreviewService } from '../../../services/pdf-preview.service';
import { CitaModel } from '../../../commom/pdf-modelos/cita.model';

@Component({
  selector: 'app-historial',
  templateUrl: './historial.component.html',
  styleUrls: ['./historial.component.css']
})
export class HistorialComponent implements OnInit {
  public historial!: listarHistorialDto;
  public detalles: resumenDetalleHistorial[] = [];
  public detallesFiltrados: resumenDetalleHistorial[] = [];
  public tratamientoVigentes!: ListarTratamientoVigenteDto[];
  public loading = false;
  public pacienteId!: number;
  public Math = Math;

  // Filtros
  public filtroEstado = 'todos';
  public searchTerm = '';

  // Paginación para detalles
  public currentPage = 1;
  public itemsPerPage = 2;

  // Paginación para tratamientos vigentes
  public currentPageTratamientos = 1;
  public itemsPerPageTratamientos = 2;

  // Opciones de filtros
  public estadosDisponibles = [
    { value: 'todos', label: 'Todos los estados' },
    ...Object.values(estadoCita).map(estado => ({
      value: estado,
      label: estado.charAt(0).toUpperCase() + estado.slice(1).toLowerCase()
    }))
  ];

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private citasService: CitasService,
    private historialService: HistorialService,
    private tratamientoService: TratamientoService,
    private pdfPreviewService: PdfPreviewService
  ) { }

  ngOnInit(): void {
    const historialParam = this.route.snapshot.paramMap.get('id') || this.route.snapshot.paramMap.get('Id');

    if (historialParam) {
      this.pacienteId = Number(historialParam);
      this.cargarHistorial(this.pacienteId);
    }
  }

  cargarHistorial(Id: number): void {
    this.loading = true;
    this.historialService.getHistorialByPacienteId(Id).subscribe({
      next: (data) => {
        // El backend devuelve un array, tomamos el primer elemento
        if (data && data.length > 0) {
          this.historial = data[0];
          // Ordenar detalles del más nuevo al más antiguo (por fecha descendente)
          this.detalles = (this.historial.detalleHistorial || []).sort((a, b) => {
            const fechaA = new Date(a.fecha);
            const fechaB = new Date(b.fecha);
            return fechaB.getTime() - fechaA.getTime(); // Orden descendente (más nuevo primero)
          });
          this.aplicarFiltros();

          // Cargar tratamientos vigentes
          this.CargarTratamientosVigentes(this.historial.codigo);
        } else {
          this.historial = null as any;
          this.detalles = [];
          this.detallesFiltrados = [];
          this.tratamientoVigentes = [];
        }

        this.loading = false;
      },
      error: (error) => {
        console.error('Error al cargar el historial:', error);
        this.loading = false;

        // Si es un error 404, significa que no tiene historial creado
        if (error.status === 404) {
          Swal.fire({
            title: 'Sin Historial',
            text: 'Este paciente aún no tiene un historial médico creado.',
            icon: 'info',
            confirmButtonText: 'Entendido',
            confirmButtonColor: '#10b981'
          }).then(() => {
            this.volverALista();
          });
        } else {
          Swal.fire({
            title: 'Error',
            text: 'No se pudo cargar el historial del paciente',
            icon: 'error'
          });
        }
      }
    });
  }

  CargarTratamientosVigentes(codigoHistorial: string): void {
    this.tratamientoService.listarTratamientoPorHistorial(codigoHistorial).subscribe({
      next: (data) => {
        this.tratamientoVigentes = data;
      },
      error: (error) => {
        console.error('Error al cargar tratamientos vigentes:', error);
      }
    });
  }

  volverALista(): void {
    this.router.navigate(['/home/paciente/listar']);
  }


  editarDetalle(detalle: resumenDetalleHistorial): void {

    if(detalle.cita.encargado){
      this.router.navigate([`/home/paciente/procedimientos/${this.pacienteId}/${detalle.id}`]);
      return;
    }

    this.citasService.asignarCCita(detalle.cita.id).subscribe({
      next: (response) => {
        Swal.fire({
          title: 'Cita Asignada',
          text: response.mensaje,
          icon: 'success'
        });
        this.router.navigate([`/home/paciente/procedimientos/${this.pacienteId}/${detalle.id}`]);
      },
      error: (error) => {
        Swal.fire({
          title: 'Error',
          text: error?.error?.message || 'No se pudo asignar la cita',
          icon: 'error'
        });
      }
    });
  }


  trackByDetalleId(index: number, detalle: resumenDetalleHistorial): number {
    return detalle.id;
  }

  trackByTratamientoId(index: number, tratamiento: ListarTratamientoVigenteDto): number {
    return tratamiento.id;
  }

  cancelarTratamiento(tratamiento: ListarTratamientoVigenteDto): void {
    Swal.fire({
      title: '¿Cancelar tratamiento?',
      text: `¿Estás seguro de cancelar el tratamiento "${tratamiento.nombre}"?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#6b7280',
      confirmButtonText: 'Sí, cancelar',
      cancelButtonText: 'No, mantener'
    }).then((result) => {
      if (result.isConfirmed) {
        this.tratamientoService.cancelarTratamiento(tratamiento.id).subscribe({
          next: () => {
            Swal.fire({
              title: 'Cancelado',
              text: 'El tratamiento ha sido cancelado correctamente.',
              icon: 'success',
              confirmButtonColor: '#10b981'
            });
            // Recargar tratamientos y resetear página
            this.currentPageTratamientos = 1;
            this.CargarTratamientosVigentes(this.historial.codigo);
          },
          error: (error) => {
            Swal.fire({
              title: 'Error',
              text: 'No se pudo cancelar el tratamiento',
              icon: 'error'
            });
          }
        });
      }
    });
  }

  finalizarTratamiento(tratamiento: ListarTratamientoVigenteDto): void {
    Swal.fire({
      title: '¿Finalizar tratamiento?',
      text: `¿Estás seguro de finalizar el tratamiento "${tratamiento.nombre}"?`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#10b981',
      cancelButtonColor: '#6b7280',
      confirmButtonText: 'Sí, finalizar',
      cancelButtonText: 'No, continuar'
    }).then((result) => {
      if (result.isConfirmed) {
        this.tratamientoService.finalizarTratamiento(tratamiento.id).subscribe({
          next: () => {
            Swal.fire({
              title: 'Finalizado',
              text: 'El tratamiento ha sido finalizado correctamente.',
              icon: 'success',
              confirmButtonColor: '#10b981'
            });
            // Recargar tratamientos y resetear página
            this.currentPageTratamientos = 1;
            this.CargarTratamientosVigentes(this.historial.codigo);
          },
          error: (error) => {
            Swal.fire({
              title: 'Error',
              text: 'No se pudo finalizar el tratamiento',
              icon: 'error'
            });
          }
        });
      }
    });
  }

  aplicarFiltros(): void {
    let resultado = [...this.detalles];

    // Filtrar por búsqueda
    if (this.searchTerm.trim()) {
      const term = this.searchTerm.toLowerCase().trim();
      resultado = resultado.filter(detalle =>
        detalle.cita.tipoCita.nombre.toLowerCase().includes(term) ||
        (detalle.cita.encargado?.nombre.toLowerCase().includes(term)) ||
        (detalle.receta && detalle.receta.toLowerCase().includes(term)) ||
        detalle.id.toString().includes(term)
      );
    }

    // Filtrar por estado de cita
    if (this.filtroEstado !== 'todos') {
      resultado = resultado.filter(detalle =>
        detalle.cita.estado.toLowerCase() === this.filtroEstado.toLowerCase()
      );
    }

    this.detallesFiltrados = resultado;
    this.currentPage = 1; // Reset página al filtrar
  }

  onSearchChange(): void {
    this.aplicarFiltros();
  }

  onFiltroChange(): void {
    this.aplicarFiltros();
  }

  limpiarFiltros(): void {
    this.searchTerm = '';
    this.filtroEstado = 'todos';
    this.aplicarFiltros();
  }

  hayFiltrosActivos(): boolean {
    return !!(this.searchTerm.trim() || this.filtroEstado !== 'todos');
  }

  getFiltrosActivos(): string[] {
    const filtros: string[] = [];

    if (this.searchTerm.trim()) {
      filtros.push(`Búsqueda: "${this.searchTerm}"`);
    }

    if (this.filtroEstado && this.filtroEstado !== 'todos') {
      const estadoTexto = this.estadosDisponibles.find(e => e.value === this.filtroEstado)?.label || this.filtroEstado;
      filtros.push(`Estado: ${estadoTexto}`);
    }

    return filtros;
  }

  // Getters para paginación de detalles
  get totalDetalles(): number {
    return this.detalles.length;
  }

  get totalFiltrados(): number {
    return this.detallesFiltrados.length;
  }

  get detallesPaginados(): resumenDetalleHistorial[] {
    const startIndex = (this.currentPage - 1) * this.itemsPerPage;
    const endIndex = startIndex + this.itemsPerPage;
    return this.detallesFiltrados.slice(startIndex, endIndex);
  }

  get totalPages(): number {
    return Math.ceil(this.totalFiltrados / this.itemsPerPage);
  }

  // Getters para paginación de tratamientos vigentes
  get totalTratamientos(): number {
    return this.tratamientoVigentes?.length || 0;
  }

  get tratamientosPaginados(): ListarTratamientoVigenteDto[] {
    if (!this.tratamientoVigentes) return [];
    const startIndex = (this.currentPageTratamientos - 1) * this.itemsPerPageTratamientos;
    const endIndex = startIndex + this.itemsPerPageTratamientos;
    return this.tratamientoVigentes.slice(startIndex, endIndex);
  }

  get totalPagesTratamientos(): number {
    return Math.ceil(this.totalTratamientos / this.itemsPerPageTratamientos);
  }

  // Métodos de paginación
  previousPage(): void {
    if (this.currentPage > 1) {
      this.currentPage--;
    }
  }

  nextPage(): void {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
    }
  }

  goToPage(page: number): void {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
    }
  }

  getPages(): number[] {
    const pages: number[] = [];
    const totalPages = this.totalPages;

    if (totalPages <= 5) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      if (this.currentPage <= 3) {
        pages.push(1, 2, 3, 4, 5);
      } else if (this.currentPage >= totalPages - 2) {
        pages.push(totalPages - 4, totalPages - 3, totalPages - 2, totalPages - 1, totalPages);
      } else {
        pages.push(this.currentPage - 2, this.currentPage - 1, this.currentPage, this.currentPage + 1, this.currentPage + 2);
      }
    }

    return pages;
  }

  // Métodos de paginación para tratamientos vigentes
  previousPageTratamientos(): void {
    if (this.currentPageTratamientos > 1) {
      this.currentPageTratamientos--;
    }
  }

  nextPageTratamientos(): void {
    if (this.currentPageTratamientos < this.totalPagesTratamientos) {
      this.currentPageTratamientos++;
    }
  }

  goToPageTratamientos(page: number): void {
    if (page >= 1 && page <= this.totalPagesTratamientos) {
      this.currentPageTratamientos = page;
    }
  }

  getPagesTratamientos(): number[] {
    const pages: number[] = [];
    const totalPages = this.totalPagesTratamientos;

    if (totalPages <= 5) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      if (this.currentPageTratamientos <= 3) {
        pages.push(1, 2, 3, 4, 5);
      } else if (this.currentPageTratamientos >= totalPages - 2) {
        pages.push(totalPages - 4, totalPages - 3, totalPages - 2, totalPages - 1, totalPages);
      } else {
        pages.push(this.currentPageTratamientos - 2, this.currentPageTratamientos - 1, this.currentPageTratamientos, this.currentPageTratamientos + 1, this.currentPageTratamientos + 2);
      }
    }

    return pages;
  }

  // Método para previsualizar PDF de cita médica
  previsualizarCitaPDF(detalle: resumenDetalleHistorial): void {
    // Solo mostrar opción para citas atendidas/completadas
    if (detalle.cita.estado.toLowerCase() !== 'atendida' && detalle.cita.estado.toLowerCase() !== 'completada') {
      Swal.fire({
        title: 'Cita no atendida',
        text: 'Solo se puede generar la ficha médica de citas que han sido atendidas.',
        icon: 'info',
        confirmButtonColor: '#10b981'
      });
      return;
    }

    // Mostrar loading
    Swal.fire({
      title: 'Generando ficha médica...',
      text: 'Por favor espere mientras se procesa la información.',
      allowOutsideClick: false,
      didOpen: () => {
        Swal.showLoading();
      }
    });

    // Obtener datos de la cita para PDF
    this.citasService.pdfCita(detalle.cita.id).subscribe({
      next: (citaData) => {
        try {
          // Generar PDF
          const pdf = CitaModel.generarCitaPDF(citaData);
          
          // Cerrar loading
          Swal.close();
          
          // Mostrar preview
          const fileName = `ficha-medica-${citaData.paciente.nombre.replace(/\s+/g, '-')}.pdf`;
          this.pdfPreviewService.showPreview(pdf, fileName, `Ficha Médica - ${citaData.paciente.nombre}`);
          
        } catch (error) {
          console.error('Error al generar PDF:', error);
          Swal.fire({
            title: 'Error',
            text: 'No se pudo generar la ficha médica. Intente nuevamente.',
            icon: 'error'
          });
        }
      },
      error: (error) => {
        console.error('Error al obtener datos de la cita:', error);
        Swal.fire({
          title: 'Error',
          text: error?.error?.message || 'No se pudo cargar la información de la cita.',
          icon: 'error'
        });
      }
    });
  }

  // Método para determinar si se puede generar PDF
  puedeGenerarPDF(detalle: resumenDetalleHistorial): boolean {
    const estadosPermitidos = ['atendida', 'completada'];
    return estadosPermitidos.includes(detalle.cita.estado.toLowerCase());
  }
}
