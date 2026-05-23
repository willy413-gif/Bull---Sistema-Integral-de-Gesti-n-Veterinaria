import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CitasService } from '../../../services/citas.service';
import { ListarCitaDto } from '../dto/citas.respuestas.dto';
import { TipoServicio } from '../../../commom/enums/tipos.enum';
import { estadoCita } from '../../../commom/enums/estados.enum';
import Swal from 'sweetalert2';
import { registrarCitaDto } from '../dto/citas.envio.dto';

@Component({
  selector: 'app-listar-citas',
  templateUrl: './listar-citas.component.html',
  styleUrl: './listar-citas.component.css'
})
export class ListarCitasComponent implements OnInit {

  citas: ListarCitaDto[] = [];
  citasFiltradas: ListarCitaDto[] = [];
  filtroEstado: string = 'todas';
  filtroFecha: string = 'todas';
  fechaInicio: string = '';
  fechaFin: string = '';
  filtroTipoServicio: string = 'todos';
  filtroBusqueda: string = '';
  cargando: boolean = false;

  // Propiedades para paginación
  paginaActual: number = 1;
  elementosPorPagina: number = 5;
  citasPaginadas: ListarCitaDto[] = [];

  // Enums para usar en el template
  TipoServicio = TipoServicio;
  EstadoCita = estadoCita;

  // Opciones para los filtros
  estadosDisponibles = [
    { value: 'todas', label: 'Todas las citas' },
    ...Object.values(estadoCita).map(estado => ({
      value: estado,
      label: estado.charAt(0).toUpperCase() + estado.slice(1).toLowerCase()
    }))
  ];

  tiposServicioDisponibles = [
    { value: 'todos', label: 'Todos los tipos' },
    ...Object.values(TipoServicio).map(tipo => ({
      value: tipo,
      label: tipo.charAt(0).toUpperCase() + tipo.slice(1).toLowerCase()
    }))
  ];

  opcionesFecha = [
    { value: 'todas', label: 'Todas las fechas' },
    { value: 'hoy', label: 'Hoy' },
    { value: 'esta_semana', label: 'Esta semana' },
    { value: 'este_mes', label: 'Este mes' },
    { value: 'rango_personalizado', label: 'Rango personalizado' }
  ];

  constructor(
    private citasService: CitasService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.cargarCitas();
  }

  cargarCitas(): void {
    this.cargando = true;
    this.citasService.listarCitas().subscribe({
      next: (data) => {
        this.citas = data;
        this.aplicarFiltros();
        this.cargando = false;
        console.log('Citas cargadas:', this.citas);
      },
      error: (error) => {
        console.error('Error al cargar las citas:', error);
        this.cargando = false;
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: 'No se pudieron cargar las citas'
        });
      }
    });
  }

  aplicarFiltros(): void {
    this.citasFiltradas = this.citas.filter(cita => {
      const cumpleFiltroEstado = this.filtroEstado === 'todas' ||
        cita.estado.toLowerCase() === this.filtroEstado.toLowerCase();

      const cumpleFiltroFecha = this.cumpleFiltroFecha(cita);

      const cumpleFiltroTipoServicio = this.filtroTipoServicio === 'todos' ||
        cita.tipoCita.tipo.toLowerCase() === this.filtroTipoServicio.toLowerCase();

      const cumpleFiltroBusqueda = this.filtroBusqueda === '' ||
        cita.Paciente.nombre.toLowerCase().includes(this.filtroBusqueda.toLowerCase()) ||
        cita.Paciente.raza.toLowerCase().includes(this.filtroBusqueda.toLowerCase()) ||
        cita.Paciente.cliente.nombre.toLowerCase().includes(this.filtroBusqueda.toLowerCase()) ||
        cita.Paciente.cliente.telefono.toLowerCase().includes(this.filtroBusqueda.toLowerCase()) ||
        cita.tipoCita.nombre.toLowerCase().includes(this.filtroBusqueda.toLowerCase()) ||
        cita.tipoCita.tipo.toLowerCase().includes(this.filtroBusqueda.toLowerCase()) ||
        (cita.encargado && cita.encargado.nombre.toLowerCase().includes(this.filtroBusqueda.toLowerCase())) ||
        (cita.encargado && cita.encargado.dni.toLowerCase().includes(this.filtroBusqueda.toLowerCase()));

      return cumpleFiltroEstado && cumpleFiltroFecha && cumpleFiltroTipoServicio && cumpleFiltroBusqueda;
    });

    // Resetear página actual cuando se aplican filtros
    this.paginaActual = 1;
    this.aplicarPaginacion();
  }

  aplicarPaginacion(): void {
    const inicio = (this.paginaActual - 1) * this.elementosPorPagina;
    const fin = inicio + this.elementosPorPagina;
    this.citasPaginadas = this.citasFiltradas.slice(inicio, fin);
  }

  cumpleFiltroFecha(cita: ListarCitaDto): boolean {
    if (this.filtroFecha === 'todas') {
      return true;
    }

    const fechaCita = new Date(cita.fechaProgramada);
    const hoy = new Date();

    // Normalizar fechas para comparar solo el día
    fechaCita.setHours(0, 0, 0, 0);
    hoy.setHours(0, 0, 0, 0);

    switch (this.filtroFecha) {
      case 'hoy':
        return fechaCita.getTime() === hoy.getTime();

      case 'esta_semana':
        // Obtener el inicio de la semana (lunes)
        const inicioSemana = new Date(hoy);
        const diaActual = inicioSemana.getDay() || 7; // 0 = domingo, convertir a 7
        inicioSemana.setDate(inicioSemana.getDate() - diaActual + 1); // Lunes

        // Obtener el fin de la semana (domingo)
        const finSemana = new Date(inicioSemana);
        finSemana.setDate(finSemana.getDate() + 6); // Domingo

        return fechaCita >= inicioSemana && fechaCita <= finSemana;

      case 'este_mes':
        const inicioMes = new Date(hoy.getFullYear(), hoy.getMonth(), 1);
        const finMes = new Date(hoy.getFullYear(), hoy.getMonth() + 1, 0);

        return fechaCita >= inicioMes && fechaCita <= finMes;

      case 'rango_personalizado':
        if (this.fechaInicio && this.fechaFin) {
          const inicio = new Date(this.fechaInicio);
          const fin = new Date(this.fechaFin);
          inicio.setHours(0, 0, 0, 0);
          fin.setHours(0, 0, 0, 0);

          return fechaCita >= inicio && fechaCita <= fin;
        }
        return true; // Si no hay fechas de rango, mostrar todas

      default:
        return true;
    }
  }

  onFiltroEstadoChange(): void {
    this.aplicarFiltros();
  }

  onFiltroFechaChange(): void {
    // Si se selecciona rango personalizado y no hay fechas, establecer fechas por defecto
    if (this.filtroFecha === 'rango_personalizado' && (!this.fechaInicio || !this.fechaFin)) {
      const hoy = new Date();
      this.fechaInicio = this.formatearFechaParaInput(hoy);

      const finSemana = new Date(hoy);
      finSemana.setDate(hoy.getDate() + 7);
      this.fechaFin = this.formatearFechaParaInput(finSemana);
    }    this.aplicarFiltros();
  }

  onFechaInicioChange(): void {
    if (this.filtroFecha === 'rango_personalizado') {
      this.aplicarFiltros();
    }
  }

  onFechaFinChange(): void {
    if (this.filtroFecha === 'rango_personalizado') {
      this.aplicarFiltros();
    }
  }

  onFiltroTipoServicioChange(): void {
    this.aplicarFiltros();
  }

  onBusquedaChange(): void {
    this.aplicarFiltros();
  }

  cancelarCita(cita: ListarCitaDto): void {
    Swal.fire({
      title: '¿Confirmar cancelación?',
      text: `¿Deseas cancelar la cita de ${cita.Paciente.nombre}?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#dc3545',
      cancelButtonColor: '#6c757d',
      confirmButtonText: 'Sí, cancelar',
      cancelButtonText: 'No cancelar'
    }).then((result) => {
      if (result.isConfirmed) {
        this.citasService.cancelarCita(cita.id).subscribe({
          next: (response) => {
            Swal.fire({
              icon: 'success',
              title: 'Cancelación exitosa',
              text: response.mensaje,
              timer: 2000,
              showConfirmButton: false
            });
            this.aplicarFiltros();
            this.cargarCitas();
          },
          error: (error) => {
            console.error('Error al cancelar cita:', error);
            Swal.fire({
              icon: 'error',
              title: 'Error',
              text: error?.error?.message || 'No se pudo cancelar la cita'
            });
          }
        });
      }
    });
  }

  private actualizarCita(citaId: number, cita: Partial<registrarCitaDto>): void {
    this.citasService.actualizarCita(citaId, cita).subscribe({
      next: (response) => {
        Swal.fire({
          icon: 'success',
          title: 'Cita actualizada',
          text: response.mensaje || 'La cita ha sido actualizada correctamente',
          timer: 3000,
          showConfirmButton: true,
          confirmButtonColor: '#1976d2'
        });
        this.cargarCitas(); // Recargar la lista
      },
      error: (error) => {
        console.error('Error al actualizar estado:', error);
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: error?.error?.message || 'No se pudo actualizar la cita. Intente nuevamente.',
          confirmButtonColor: '#ef4444'
        });
      }
    });
  }

  getEstadoBadgeClass(estado: string): string {
    switch (estado.toLowerCase()) {
      case 'programada':
        return 'badge bg-primary';
      case 'atendida':
        return 'badge bg-success';
      case 'cancelada':
        return 'badge bg-danger';
      default:
        return 'badge bg-secondary';
    }
  }

  formatearFecha(fecha: Date | string): string {
    // Si la fecha viene como string del backend, manejarla especialmente
    if (typeof fecha === 'string') {
      // Crear fecha local sin problemas de zona horaria
      const partes = fecha.split('T')[0].split('-'); // Obtener YYYY-MM-DD
      const fechaLocal = new Date(parseInt(partes[0]), parseInt(partes[1]) - 1, parseInt(partes[2]));
      return fechaLocal.toLocaleDateString('es-ES', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
      });
    }

    const fechaObj = new Date(fecha);
    return fechaObj.toLocaleDateString('es-ES', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  }

  // Método para formatear fecha para inputs tipo date (YYYY-MM-DD) sin problemas de zona horaria
  formatearFechaParaInput(fecha: Date | string): string {
    // Si la fecha viene como string del backend, evitamos el problema de zona horaria
    if (typeof fecha === 'string') {
      // Si ya está en formato YYYY-MM-DD, devolverla tal como está
      if (fecha.match(/^\d{4}-\d{2}-\d{2}$/)) {
        return fecha;
      }
      // Si viene como YYYY-MM-DDTHH:mm:ss, extraer solo la fecha
      if (fecha.includes('T')) {
        return fecha.split('T')[0];
      }
    }

    // Si es un objeto Date, formatear manualmente para evitar zona horaria
    const fechaObj = new Date(fecha);
    const año = fechaObj.getFullYear();
    const mes = String(fechaObj.getMonth() + 1).padStart(2, '0');
    const dia = String(fechaObj.getDate()).padStart(2, '0');
    return `${año}-${mes}-${dia}`;
  }

  formatearHora(hora: string): string {
    return hora.substring(0, 5); // Extraer solo HH:MM de HH:MM:SS
  }

  trackByCitaId(index: number, cita: ListarCitaDto): number {
    return cita.id;
  }

  getTotalCitasPorEstado(estado: string): number {
    return this.citas.filter(cita =>
      cita.estado.toLowerCase() === estado.toLowerCase()
    ).length;
  }

  limpiarBusqueda(): void {
    this.filtroBusqueda = '';
    this.aplicarFiltros();
  }

  limpiarTodosFiltros(): void {
    this.filtroBusqueda = '';
    this.filtroEstado = 'todas';
    this.filtroFecha = 'todas';
    this.filtroTipoServicio = 'todos';
    this.aplicarFiltros();
  }

  abrirModalActualizar(cita: ListarCitaDto): void {
    // Formatear la fecha y hora para los inputs sin problemas de zona horaria
    const fechaFormateada = this.formatearFechaParaInput(cita.fechaProgramada);

    Swal.fire({
      title: 'Reprogramar Cita',
      html: `
        <div style="text-align: left; margin-bottom: 20px;">
          <p><strong>Paciente:</strong> ${cita.Paciente.nombre}</p>
          <p><strong>Cliente:</strong> ${cita.Paciente.cliente.nombre}</p>
          <p><strong>Tipo de Cita:</strong> ${cita.tipoCita.nombre}</p>
          <p><strong>Encargado:</strong> ${cita.encargado ? cita.encargado.nombre : 'No asignado'}</p>
        </div>
        <div style="display: flex; flex-direction: column; gap: 15px; text-align: left;">
          <div>
            <label for="nuevaFecha" style="display: block; margin-bottom: 5px; font-weight: 600; color: #374151;">
              Nueva Fecha:
            </label>
            <input
              id="nuevaFecha"
              type="date"
              class="swal2-input"
              value="${fechaFormateada}"
              style="margin: 0; width: 100%;"
            >
          </div>
          <div>
            <label for="nuevaHora" style="display: block; margin-bottom: 5px; font-weight: 600; color: #374151;">
              Nueva Hora:
            </label>
            <input
              id="nuevaHora"
              type="time"
              class="swal2-input"
              value="${cita.horaProgramada}"
              style="margin: 0; width: 100%;"
            >
          </div>
        </div>
      `,
      icon: 'info',
      showCancelButton: true,
      confirmButtonColor: '#1976d2',
      cancelButtonColor: '#6b7280',
      confirmButtonText: '<i class="fas fa-calendar-alt"></i> Reprogramar',
      cancelButtonText: '<i class="fas fa-times"></i> Cancelar',
      focusConfirm: false,
      width: '450px',
      preConfirm: () => {
        const fechaInput = document.getElementById('nuevaFecha') as HTMLInputElement;
        const horaInput = document.getElementById('nuevaHora') as HTMLInputElement;

        const nuevaFecha = fechaInput.value;
        const nuevaHora = horaInput.value;

        if (!nuevaFecha) {
          Swal.showValidationMessage('La fecha es obligatoria');
          return false;
        }

        if (!nuevaHora) {
          Swal.showValidationMessage('La hora es obligatoria');
          return false;
        }

        // Validar que la fecha no sea en el pasado
        const fechaSeleccionada = new Date(nuevaFecha + 'T' + nuevaHora);
        const ahora = new Date();

        if (fechaSeleccionada < ahora) {
          Swal.showValidationMessage('No se puede programar una cita en el pasado');
          return false;
        }

        return {
          fecha: nuevaFecha,
          hora: nuevaHora
        };
      }
    }).then((result) => {
      if (result.isConfirmed && result.value) {
        const citaActualizada: Partial<registrarCitaDto> = {
          fechaProgramada: new Date(result.value.fecha),
          horaProgramada: result.value.hora
        };

        this.actualizarCita(cita.id, citaActualizada);
      }
    });
  }

  get tieneFiltroActivo(): boolean {
    return this.filtroBusqueda.trim().length > 0 ||
           this.filtroEstado !== 'todas' ||
           this.filtroFecha !== 'todas' ||
           this.filtroTipoServicio !== 'todos';
  }

  // Métodos para paginación
  get totalPaginas(): number {
    return Math.ceil(this.citasFiltradas.length / this.elementosPorPagina);
  }

  get elementoFinal(): number {
    return Math.min(this.paginaActual * this.elementosPorPagina, this.citasFiltradas.length);
  }

  get paginasVisibles(): number[] {
    const total = this.totalPaginas;
    const actual = this.paginaActual;
    const paginas: number[] = [];

    // Mostrar máximo 5 páginas
    let inicio = Math.max(1, actual - 2);
    let fin = Math.min(total, inicio + 4);

    // Ajustar inicio si estamos cerca del final
    if (fin - inicio < 4) {
      inicio = Math.max(1, fin - 4);
    }

    for (let i = inicio; i <= fin; i++) {
      paginas.push(i);
    }

    return paginas;
  }

  cambiarPagina(pagina: number): void {
    if (pagina >= 1 && pagina <= this.totalPaginas) {
      this.paginaActual = pagina;
      this.aplicarPaginacion();
    }
  }

  paginaAnterior(): void {
    if (this.paginaActual > 1) {
      this.paginaActual--;
      this.aplicarPaginacion();
    }
  }

  paginaSiguiente(): void {
    if (this.paginaActual < this.totalPaginas) {
      this.paginaActual++;
      this.aplicarPaginacion();
    }
  }

  navegarANuevaCita(): void {
    this.router.navigate(['/home/citas/registrar']);
  }
}
