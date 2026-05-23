import { Component, OnInit } from '@angular/core';
import { PacientesService } from '../../../services/pacientes.service';
import { listarPacientes } from '../dto/paciente.respuestas.dto';
import Swal from 'sweetalert2';
import { Router } from '@angular/router';
import { estadoPaciente } from '../../../commom/enums/estados.enum';
import { HistorialService } from '../../../services/historial.service';

@Component({
  selector: 'app-listar',
  templateUrl: './listar.component.html',
  styleUrls: ['./listar.component.css']
})
export class ListarComponent implements OnInit {

  // Datos
  pacientes: listarPacientes[] = [];
  pacientesFiltrados: listarPacientes[] = [];

  // Estados
  loading = false;
  searchTerm = '';
  filtroEstado = 'todos';

  // Paginación simple
  currentPage = 1;
  itemsPerPage = 10;

  // Opciones de filtros
  estadosDisponibles = [
    { value: 'todos', label: 'Todos los estados' },
    ...Object.values(estadoPaciente).map(estado => ({
      value: estado,
      label: estado.charAt(0).toUpperCase() + estado.slice(1).toLowerCase()
    }))
  ];


  constructor(
    private router: Router,
    private historialService: HistorialService,
    private pacienteService: PacientesService
  ) { }

  ngOnInit(): void {
    this.cargarPacientes();
  }

  async cargarPacientes(): Promise<void> {
    this.loading = true;
    try {
      this.pacienteService.listarPacientes().subscribe({
        next: (data) => {
          this.pacientes = data;
          this.aplicarFiltros();
          this.loading = false;
        },
        error: (error) => {
          console.error('Error al cargar pacientes:', error);
          this.loading = false;
          Swal.fire({
            title: 'Error',
            text: 'No se pudieron cargar los pacientes',
            icon: 'error'
          });
        }
      });
    } catch (error) {
      console.error('Error al cargar pacientes:', error);
      this.loading = false;
    }
  }

  aplicarFiltros(): void {
    let resultado = [...this.pacientes];

    // Filtrar por búsqueda
    if (this.searchTerm.trim()) {
      const term = this.searchTerm.toLowerCase().trim();
      resultado = resultado.filter(paciente => {
        const nombrePaciente = (paciente.nombre || '').toLowerCase();
        const codigoPaciente = (paciente.codigo || '').toLowerCase();
        const nombreDueno = (paciente.dueno?.nombre || '').toLowerCase();
        const nombreAnimal = (paciente.animal?.nombre || '').toLowerCase();
        const tipoAnimal = (paciente.animal?.tipoAnimal?.nombre || '').toLowerCase();
        const codigoHistorial = (this.getCodigoHistorial(paciente.historial) || '').toLowerCase();

        return (
          nombrePaciente.includes(term) ||
          codigoPaciente.includes(term) ||
          nombreDueno.includes(term) ||
          nombreAnimal.includes(term) ||
          tipoAnimal.includes(term) ||
          codigoHistorial.includes(term)
        );
      });
    }

    // Filtrar por estado
    if (this.filtroEstado !== 'todos') {
      resultado = resultado.filter(paciente =>
        paciente.estado.toLowerCase() === this.filtroEstado.toLowerCase()
      );
    }

    this.pacientesFiltrados = resultado;
  }

  onSearchChange(): void {
    this.aplicarFiltros();
  }

  onFiltroChange(): void {
    this.aplicarFiltros();
  }

  editarPaciente(paciente: listarPacientes): void {
    this.router.navigate(['/home/paciente/editar', paciente.id], {
      state: { paciente }
    });
  }

  eliminarPaciente(paciente: listarPacientes): void {
    Swal.fire({
      title: '¿Eliminar paciente?',
      text: `¿Estás seguro que quieres eliminar a ${paciente.nombre}?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar'
    }).then((result) => {
      if (result.isConfirmed) {
        // TODO: Implementar eliminación
        console.log(`Eliminar paciente: ${paciente.nombre}`);
        Swal.fire('¡Eliminado!', 'El paciente ha sido eliminado.', 'success');
      }
    });
  }

  verHistorialMedico(paciente: listarPacientes): void {
    if (this.esHistorialObjeto(paciente.historial)) {
      this.router.navigate(['/home/paciente/historial', paciente.id]);
      return;
    }
    this.mostrarModalCrearHistorial(paciente);
  }

  mostrarModalCrearHistorial(paciente: listarPacientes): void {
    const codigoPorDefecto = this.generarCodigoHistorial(paciente.id);

    Swal.fire({
      title: 'Crear Historial Médico',
      html: `
        <div style="text-align: left; margin-bottom: 20px;">
          <p><strong>Paciente:</strong> ${paciente.nombre}</p>
          <p><strong>Código:</strong> ${paciente.codigo}</p>
        </div>
        <div style="text-align: left;">
          <label for="codigoHistorial" style="display: block; margin-bottom: 8px; font-weight: 600; color: #374151;">
            Código del Historial:
          </label>
          <input
            id="codigoHistorial"
            class="swal2-input"
            placeholder="Código del historial"
            value="${codigoPorDefecto}"
            maxlength="5"
            style="margin: 0; width: 100%; text-align: center; font-weight: 600; color: #059669;"
          >
          <small style="color: #6b7280; font-size: 12px; margin-top: 5px; display: block;">
            Puedes modificar el código si es necesario (máximo 5 caracteres)
          </small>
        </div>
      `,
      icon: 'info',
      showCancelButton: true,
      confirmButtonColor: '#10b981',
      cancelButtonColor: '#6b7280',
      confirmButtonText: '<i class="fas fa-save"></i> Crear Historial',
      cancelButtonText: '<i class="fas fa-times"></i> Cancelar',
      focusConfirm: false,
      preConfirm: () => {
        const codigoInput = document.getElementById('codigoHistorial') as HTMLInputElement;
        const codigo = codigoInput.value.trim();

        if (!codigo) {
          Swal.showValidationMessage('El código del historial es obligatorio');
          return false;
        }

        if (codigo.length < 2) {
          Swal.showValidationMessage('El código debe tener al menos 2 caracteres');
          return false;
        }

        return { codigo };
      }
    }).then((result) => {
      if (result.isConfirmed && result.value) {
        this.crearHistorial(paciente, result.value.codigo);
      }
    });
  }

  generarCodigoHistorial(pacienteId: number): string {
    const idString = pacienteId.toString();
    const maxCaracteres = 5;
    const prefijo = 'H';
    const espacioDisponible = maxCaracteres - prefijo.length;

    if (idString.length > espacioDisponible) {
      return prefijo + idString.slice(-espacioDisponible);
    } else {
      return prefijo + idString.padStart(espacioDisponible, '0');
    }
  }

  crearHistorial(paciente: listarPacientes, codigo: string): void {
    const historialData = {
      codigo: codigo,
      pacienteId: paciente.id
    };

    this.historialService.crearHistorial(historialData).subscribe({
      next: (response) => {
        Swal.fire({
          icon: 'success',
          title: 'Historial Creado',
          text: `El historial médico para ${paciente.nombre} ha sido creado con éxito.`,
          showConfirmButton: true,
          confirmButtonColor: '#10b981'
        }).then(() => {
          this.cargarPacientes();
          this.router.navigate(['/home/paciente/historial', paciente.id]);
        });
      },
      error: (error) => {
        Swal.fire({
          icon: 'error',
          title: 'Error al crear historial',
          text: error?.error?.message || 'Ocurrió un error al crear el historial médico',
          confirmButtonColor: '#ef4444'
        });
      }
    });
  }

  actualizarDatos(): void {
    this.cargarPacientes();
  }

  // Getters
  get totalPacientes(): number {
    return this.pacientes.length;
  }

  get totalFiltrados(): number {
    return this.pacientesFiltrados.length;
  }

  get pacientesPaginados(): listarPacientes[] {
    const startIndex = (this.currentPage - 1) * this.itemsPerPage;
    const endIndex = startIndex + this.itemsPerPage;
    return this.pacientesFiltrados.slice(startIndex, endIndex);
  }

  // Método para limpiar filtros
  limpiarFiltros(): void {
    this.searchTerm = '';
    this.filtroEstado = 'todos';
    this.aplicarFiltros();
  }

  // Método para verificar si hay filtros activos
  hayFiltrosActivos(): boolean {
    return !!(this.searchTerm.trim() || this.filtroEstado !== 'todos');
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

    return filtros;
  }

  // Método para verificar si el historial es un objeto
  esHistorialObjeto(historial: any): boolean {
    return typeof historial === 'object' && historial !== null;
  }

  // Método para obtener el código del historial de forma segura
  getCodigoHistorial(historial: any): string {
    return this.esHistorialObjeto(historial) ? historial.codigo : '';
  }

  // Método para verificar si el paciente puede tener citas (debe tener historial)
  puedeAgregarCita(paciente: listarPacientes): boolean {
    return this.esHistorialObjeto(paciente.historial);
  }

  // Método para obtener el texto del tooltip para el botón de cita
  getTooltipCita(paciente: listarPacientes): string {
    return this.puedeAgregarCita(paciente) 
      ? `Agregar cita para ${paciente.nombre}`
      : `${paciente.nombre} necesita un historial médico antes de poder agendar citas`;
  }

  anadirCita(paciente: listarPacientes): void {
    if (!this.puedeAgregarCita(paciente)) {
      Swal.fire({
        icon: 'warning',
        title: 'Historial requerido',
        text: `${paciente.nombre} necesita un historial médico antes de poder agendar citas. ¿Deseas crear uno ahora?`,
        showCancelButton: true,
        confirmButtonColor: '#10b981',
        cancelButtonColor: '#6b7280',
        confirmButtonText: 'Crear historial',
        cancelButtonText: 'Cancelar'
      }).then((result) => {
        if (result.isConfirmed) {
          this.mostrarModalCrearHistorial(paciente);
        }
      });
      return;
    }

    this.router.navigate(['/home/citas/registrar', paciente.id], {
      state: { paciente: paciente }
    });
  }
}
