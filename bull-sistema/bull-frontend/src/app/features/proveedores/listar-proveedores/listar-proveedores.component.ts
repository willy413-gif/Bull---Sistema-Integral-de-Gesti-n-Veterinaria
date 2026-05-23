import { Component, OnInit } from '@angular/core';
import { ProveedorService } from '../../../services/proveedor.service';
import { ListarProveedorDto } from '../dto/proveedor.repuesta.dto';
import Swal from 'sweetalert2';
import { estadoProveedor } from '../../../commom/enums/estados.enum';
import { Router } from '@angular/router';

@Component({
  selector: 'app-listar-proveedores',
  templateUrl: './listar-proveedores.component.html',
  styleUrls: ['./listar-proveedores.component.css']
})
export class ListarProveedoresComponent implements OnInit {
  // Datos
  proveedores: ListarProveedorDto[] = [];
  proveedoresFiltrados: ListarProveedorDto[] = [];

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
      ...Object.values(estadoProveedor).map(estado => ({
       value: estado,
       label: estado.charAt(0).toUpperCase() + estado.slice(1).toLowerCase()
     }))
  ];

  constructor(
    private router: Router,
    private proveedorService: ProveedorService) { }

  ngOnInit(): void {
    this.cargarProveedores();
  }

  async cargarProveedores(): Promise<void> {
    this.loading = true;
    try {
      this.proveedorService.listarProveedores().subscribe({
        next: (data) => {
          this.proveedores = data;
          this.aplicarFiltros();
          this.loading = false;
        },
        error: (error) => {
          console.error('Error al cargar proveedores:', error);
          this.loading = false;
        }
      });
    } catch (error) {
      console.error('Error al cargar proveedores:', error);
      this.loading = false;
    }
  }

  // Método para abrir modal de cambio de estado
   async cambiarEstado(ListarProveedorDto: ListarProveedorDto): Promise<void> {
      // Opciones de estado disponibles
      const estadosDisponibles = {
        [estadoProveedor.PRUEBA]: 'Prueba',
        [estadoProveedor.RECOMENDADO]: 'Recomendado',
        [estadoProveedor.NO_RECOMENDADO]: 'No Recomendado',
        [estadoProveedor.INACTIVO]: 'Inactivo',
      };

      // Crear opciones para el select de SweetAlert2
      const inputOptions: Record<string, string> = {};
      Object.entries(estadosDisponibles).forEach(([key, value]) => {
        inputOptions[key] = value;
      });

      const { value: nuevoEstado } = await Swal.fire({
        title: 'Cambiar estado del proveedor',
        text: `Selecciona el nuevo estado para ${ListarProveedorDto.nombre}`,
        input: 'select',
        inputOptions: inputOptions,
        inputValue: ListarProveedorDto.estado,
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

      if (nuevoEstado && nuevoEstado !== ListarProveedorDto.estado) {
        this.proveedorService.ActualizarEstadoProveedor(ListarProveedorDto.id, nuevoEstado).subscribe({
          next: (data) => {
            Swal.fire({
              icon: 'success',
              title: 'Estado actualizado',
              text: data['mensaje'],
              timer: 2000,
              showConfirmButton: false
            });
            // Actualizar la lista
            this.cargarProveedores();
          },
          error: (err) => {
            console.error('Error al cambiar estado del proveedor:', err);
            Swal.fire({
              icon: 'error',
              title: 'Error',
               text: `${err.error.message}`,
            });
          }
        });
      }
    }

  aplicarFiltros(): void {
    let resultado = [...this.proveedores];

    // Filtrar por búsqueda
    if (this.searchTerm.trim()) {
      const term = this.searchTerm.toLowerCase().trim();
      resultado = resultado.filter(proveedor =>
        proveedor.nombre.toLowerCase().includes(term) ||
        proveedor.correo.toLowerCase().includes(term) ||
        proveedor.docIdentidad.toString().includes(term)
      );
    }

    // Filtrar por estado
    if (this.filtroEstado !== 'todos') {
      resultado = resultado.filter(proveedor =>
        proveedor.estado.toLowerCase() === this.filtroEstado.toLowerCase()
      );
    }

    this.proveedoresFiltrados = resultado;
  }

  onSearchChange(): void {
    this.aplicarFiltros();
  }

  onFiltroChange(): void {
    this.aplicarFiltros();
  }

  // Métodos de acciones
  nuevoProveedor(): void {
    this.router.navigate(['/home/proveedor/registrarProveedor']);
  }

  editarProveedor(proveedor: ListarProveedorDto): void {
    this.router.navigate([`/home/proveedor/editarProveedor/${proveedor.id}`],
    );
  }

  verDetalle(proveedor: ListarProveedorDto): void {
    Swal.fire({
      title: proveedor.nombre,
      html: `
        <div style="text-align: left;">
          <p><strong>Email:</strong> ${proveedor.correo}</p>
          <p><strong>Teléfono:</strong> ${proveedor.telefono}</p>
          <p><strong>Documento:</strong> ${proveedor.tipoDoc} - ${proveedor.docIdentidad}</p>
          <p><strong>Especialidad:</strong> ${proveedor.especialidad}</p>
          <p><strong>Tipo:</strong> ${proveedor.tipoProveedor}</p>
          <p><strong>Estado:</strong> ${proveedor.estado}</p>
        </div>
      `,
      icon: 'info',
      width: 500
    });
  }

  actualizarDatos(): void {
    this.cargarProveedores();
  }

  // Getters
  get totalProveedores(): number {
    return this.proveedores.length;
  }

  get totalFiltrados(): number {
    return this.proveedoresFiltrados.length;
  }

  get proveedoresPaginados(): ListarProveedorDto[] {
    const startIndex = (this.currentPage - 1) * this.itemsPerPage;
    const endIndex = startIndex + this.itemsPerPage;
    return this.proveedoresFiltrados.slice(startIndex, endIndex);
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
}
