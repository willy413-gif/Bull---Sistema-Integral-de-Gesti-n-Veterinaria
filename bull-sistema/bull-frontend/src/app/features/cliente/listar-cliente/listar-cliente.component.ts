import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ClienteService } from '../../../services/cliente.service';
import { ClienteListDto } from '../dto/cliente.respuestas.dto';
import { tipoDocumento, tipoEntidad } from '../../../commom/enums/tipos.enum';
import { estadoCliente } from '../../../commom/enums/estados.enum';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-listar-cliente',
  templateUrl: './listar-cliente.component.html',
  styleUrls: ['./listar-cliente.component.css']
})
export class ListarClienteComponent implements OnInit {

  public clientes: ClienteListDto[] = [];
  public clientesFiltrados: ClienteListDto[] = [];
  public clientesPaginados: ClienteListDto[] = [];
  public searchTerm: string = '';
  public filtroEstado: string = 'todos';
  public loading: boolean = false;

  // Enum references
  public estadoCliente = estadoCliente;
  public tipoEntidad = tipoEntidad;
  public tipoDocumento = tipoDocumento;

  // Estados disponibles para filtro
  public estadosDisponibles = [
    { value: 'todos', label: 'Todos los estados' },
      ...Object.values(estadoCliente).map(estado => ({
        value: estado,
        label: estado.charAt(0).toUpperCase() + estado.slice(1).toLowerCase()
      }))
  ];

  constructor(
    private clienteService: ClienteService,
    private router: Router
  ) { }

  ngOnInit(): void {
    this.cargarClientes();
  }

  cargarClientes(): void {
    this.loading = true;
    this.clienteService.listarClientes().subscribe({
      next: (data) => {
        this.clientes = data;
        this.aplicarFiltros();
        this.loading = false;
      },
      error: (error) => {
        this.loading = false;
        Swal.fire({
          icon: 'error',
          title: 'Error al cargar los clientes',
          text: error.error?.message || 'Error desconocido'
        });
      }
    });
  }

  aplicarFiltros(): void {
    let clientesFiltrados = [...this.clientes];

    // Filtro por estado
    if (this.filtroEstado !== 'todos') {
      clientesFiltrados = clientesFiltrados.filter(cliente =>
        cliente.estado === this.filtroEstado
      );
    }

    // Filtro por búsqueda
    if (this.searchTerm.trim()) {
      const termino = this.searchTerm.toLowerCase();
      clientesFiltrados = clientesFiltrados.filter(cliente =>
        cliente.nombre.toLowerCase().includes(termino) ||
        cliente.docIdentidad.toLowerCase().includes(termino) ||
        cliente.correo.toLowerCase().includes(termino) ||
        cliente.telefono.toLowerCase().includes(termino)
      );
    }

    this.clientesFiltrados = clientesFiltrados;
    this.clientesPaginados = this.clientesFiltrados; // Sin paginación por ahora
  }

  onFiltroChange(): void {
    this.aplicarFiltros();
  }

  onSearchChange(): void {
    this.aplicarFiltros();
  }

  hayFiltrosActivos(): boolean {
    return this.filtroEstado !== 'todos' || this.searchTerm.trim().length > 0;
  }

  getFiltrosActivos(): string[] {
    const filtros: string[] = [];

    if (this.filtroEstado !== 'todos') {
      const estadoLabel = this.estadosDisponibles.find(e => e.value === this.filtroEstado)?.label;
      if (estadoLabel) filtros.push(`Estado: ${estadoLabel}`);
    }

    if (this.searchTerm.trim()) {
      filtros.push(`Búsqueda: "${this.searchTerm}"`);
    }

    return filtros;
  }

  limpiarFiltros(): void {
    this.filtroEstado = 'todos';
    this.searchTerm = '';
    this.aplicarFiltros();
  }

  actualizarDatos(): void {
    this.cargarClientes();
  }

  // Navegación
  nuevoCliente(): void {
    this.router.navigate(['/home/cliente/registrar']);
  }

  editarCliente(cliente: ClienteListDto): void {
    this.router.navigate(['/home/cliente/editar/', cliente.id],{
      state: { cliente: cliente }
    });
  }

  // Cambiar estado del cliente
  cambiarEstado(cliente: ClienteListDto): void {
    const nuevoEstado = cliente.estado === estadoCliente.HABILITADO ?
                       estadoCliente.BANEADO : estadoCliente.HABILITADO;
    const accion = nuevoEstado === estadoCliente.HABILITADO ? 'habilitar' : 'banear';

    Swal.fire({
      title: `¿${accion.charAt(0).toUpperCase() + accion.slice(1)} cliente?`,
      text: `¿Está seguro de ${accion} al cliente "${cliente.nombre}"?`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: nuevoEstado === estadoCliente.HABILITADO ? '#10b981' : '#ef4444',
      cancelButtonColor: '#6b7280',
      confirmButtonText: `Sí, ${accion}`,
      cancelButtonText: 'Cancelar'
    }).then((result) => {
      if (result.isConfirmed) {
        this.clienteService.actualizarEstadoCliente(cliente.id, nuevoEstado).subscribe({
          next: (data) => {
            cliente.estado = nuevoEstado;
            Swal.fire({
              title: '¡Estado cambiado!',
              text: data.mensaje,
              icon: 'success',
              timer: 2000,
              showConfirmButton: false
            });
          },
          error: (error) => {
            Swal.fire({
              title: 'Error al cambiar estado',
              text: error.error?.message || 'Error desconocido',
              icon: 'error'
            });
          }
        });
      }
    });
  }

  // Navegar a registrar mascota para este cliente
  registrarMascota(cliente: ClienteListDto): void {
    this.router.navigate(['/home/paciente/registrar', cliente.id]);
  }

  // Getters
  get totalClientes(): number {
    return this.clientes.length;
  }

  get totalFiltrados(): number {
    return this.clientesFiltrados.length;
  }
}
