import { Component, OnInit } from '@angular/core';
import { ListarEmpleadoDto } from '../dto/empleado.repuestas.dto';
import { EmpleadosService } from '../../../services/empleados.service';
import { Router } from '@angular/router';
import { estadoEmpleado } from '../../../commom/enums/estados.enum';
import { registroUserDTO } from '../dto/empledo.evios.dto';
import { RoleUser } from '../../../commom/enums/roles.enum';
import { AuthService } from '../../../services/auth.service';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-listar-empleados',
  templateUrl: './listar-empleados.component.html',
  styleUrls: ['./listar-empleados.component.css']
})
export class ListarEmpleadosComponent implements OnInit {


  empleados: ListarEmpleadoDto[] = [];
  empleadosFiltrados: ListarEmpleadoDto[] = [];
  searchTerm: string = '';
  estadoFiltro: string = 'todos';

  // Enum para usar en el template
  EstadoEmpleado = estadoEmpleado;
  RoleUser = RoleUser;


  // Opciones para el filtro de estado
  estadosDisponibles = [
    { value: 'todos', label: 'Todos los estados' },
    ...Object.values(estadoEmpleado).map(estado => ({
      value: estado,
      label: this.getEstadoLabel(estado)
    }))
  ];

  // Modal para crear usuario
  modalUsuario = {
    visible: false,
    empleado: null as ListarEmpleadoDto | null,
    loading: false
  };

  usuarioForm: FormGroup;

  constructor(
    private empleadosService: EmpleadosService,
    private router: Router,
    private authService: AuthService,
    private fb: FormBuilder
  ) {
    // Inicializar formulario para usuario
    this.usuarioForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      role: [RoleUser.RECEPCIONISTA, [Validators.required]]
    });
  }

  ngOnInit(): void {
    this.listarEmpleados();
  }

  getEstadoLabel(estado: string): string {
    switch (estado.toLowerCase()) {
      case 'activo':
        return 'Activo';
      case 'vacaciones':
        return 'En Vacaciones';
      case 'cesado':
        return 'Cesado';
      default:
        return estado;
    }
  }

  listarEmpleados(): void {
    this.empleadosService.listarEmpleados().subscribe({
      next: (data) => {
        this.empleados = data;
        this.empleadosFiltrados = [...data];
        console.log(this.empleados);
      },
      error: (err) => {
        console.error('Error al listar empleados:', err);
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: 'No se pudieron cargar los empleados'
        });
      }
    });
  }

  filtrarEmpleados() {
    let empleadosFiltrados = [...this.empleados];

    // Aplicar filtro de estado primero
    if (this.estadoFiltro !== 'todos') {
      empleadosFiltrados = empleadosFiltrados.filter(empleado =>
        (empleado.estado || 'activo').toLowerCase() === this.estadoFiltro
      );
    }

    // Aplicar filtro de búsqueda de texto
    if (this.searchTerm.trim()) {
      const termino = this.searchTerm.toLowerCase();
      empleadosFiltrados = empleadosFiltrados.filter(empleado =>
        empleado.nombre.toLowerCase().includes(termino) ||
        empleado.apellido.toLowerCase().includes(termino) ||
        empleado.dni.includes(termino) ||
        empleado.cargo.toLowerCase().includes(termino) ||
        empleado.user.toLowerCase().includes(termino) ||
        empleado.telefono.includes(termino) ||
        empleado.salario.toString().includes(termino) ||
        this.getEstadoLabel(empleado.estado || 'activo').toLowerCase().includes(termino)
      );
    }

    this.empleadosFiltrados = empleadosFiltrados;
  }


  agregarEmpleado() {
    this.router.navigate(['/home/personal/agregarEmpleados']);
  }

  editarEmpleado(empleado: ListarEmpleadoDto) {
    this.router.navigate(['/home/personal/editarEmpleados', empleado.id], {
      state: { empleado: empleado }
    });
  }

  async cambiarEstadoEmpleado(empleado: ListarEmpleadoDto) {
    // Opciones de estado disponibles
    const estadosDisponibles = {
      [estadoEmpleado.ACTIVO]: 'Activo',
      [estadoEmpleado.VACACIONES]: 'En Vacaciones',
      [estadoEmpleado.CESADO]: 'Cesado'
    };

    // Crear opciones para el select de SweetAlert2
    const inputOptions: Record<string, string> = {};
    Object.entries(estadosDisponibles).forEach(([key, value]) => {
      inputOptions[key] = value;
    });

    const { value: nuevoEstado } = await Swal.fire({
      title: 'Cambiar estado del empleado',
      text: `Selecciona el nuevo estado para ${empleado.nombre} ${empleado.apellido}`,
      input: 'select',
      inputOptions: inputOptions,
      inputValue: empleado.estado,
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

    if (nuevoEstado && nuevoEstado !== empleado.estado) {
      this.empleadosService.actualizarEstadoEmpleado(empleado.id, nuevoEstado).subscribe({
        next: (data) => {
          Swal.fire({
            icon: 'success',
            title: 'Estado actualizado',
            text: `${data.message}`,
            timer: 2000,
            showConfirmButton: false
          });
          // Actualizar la lista
          this.listarEmpleados();
        },
        error: (err) => {
          console.error('Error al cambiar estado del empleado:', err);
          Swal.fire({
            icon: 'error',
            title: 'Error',
             text: `${err.error.message}`,
          });
        }
      });
    }
  }


  // ===== MÉTODOS PARA GESTIÓN DE USUARIOS =====

  abrirModalUsuario(empleado: ListarEmpleadoDto): void {
    this.modalUsuario.empleado = empleado;
    this.modalUsuario.visible = true;
    this.modalUsuario.loading = false;

    // Inicializar formulario con datos del empleado
    const emailSugerido = this.generarEmailSugerido(empleado);
    this.usuarioForm.patchValue({
      email: emailSugerido,
      role: RoleUser.RECEPCIONISTA
    });

    // Limpiar errores previos
    this.usuarioForm.markAsUntouched();
    this.usuarioForm.markAsPristine();
  }

  cerrarModalUsuario(): void {
    this.modalUsuario.visible = false;
    this.modalUsuario.empleado = null;
    this.modalUsuario.loading = false;
    this.usuarioForm.reset();
  }

  generarEmailSugerido(empleado: ListarEmpleadoDto): string {
    const nombre = empleado.nombre.toLowerCase().replace(/\s+/g, '');
    const apellido = empleado.apellido.toLowerCase().replace(/\s+/g, '');
    return `${nombre}.${apellido}@gmail.com`;
  }

  crearUsuario(): void {
    if (this.usuarioForm.invalid || !this.modalUsuario.empleado) {
      this.usuarioForm.markAllAsTouched();
      return;
    }

    this.modalUsuario.loading = true;

    const userData: registroUserDTO = {
      email: this.usuarioForm.get('email')?.value,
      role: this.usuarioForm.get('role')?.value,
      fechaCreacion: new Date(),
      empleado: this.modalUsuario.empleado.id
    };

    this.authService.registrarDatos(userData).subscribe({
      next: (response) => {
        Swal.fire({
          icon: 'success',
          title: 'Usuario creado exitosamente',
          text: response.message,
          timer: 3000,
          showConfirmButton: false
        });

        this.cerrarModalUsuario();
        this.listarEmpleados(); // Actualizar la lista para mostrar el usuario asignado
      },
      error: (error) => {
        console.error('Error al crear usuario:', error);
        this.modalUsuario.loading = false;

        Swal.fire({
          icon: 'error',
          title: 'Error al crear usuario',
          text: error.error?.message || 'Ocurrió un error inesperado',
          confirmButtonText: 'Entendido'
        });
      }
    });
  }

  // Métodos auxiliares para validación del formulario
  hasUsuarioError(field: string): boolean {
    const control = this.usuarioForm.get(field);
    return !!(control && control.invalid && (control.dirty || control.touched));
  }

  getUsuarioErrorMessage(field: string): string {
    const control = this.usuarioForm.get(field);
    if (control?.hasError('required')) {
      return `${field === 'email' ? 'El email' : 'El rol'} es obligatorio`;
    }
    if (control?.hasError('email')) {
      return 'El formato del email no es válido';
    }
    return '';
  }

  getRolesDisponibles() {
    return Object.values(RoleUser).map(role => ({
      value: role,
      label: this.getRoleLabel(role)
    }));
  }

  getRoleLabel(role: string): string {
    switch (role.toLowerCase()) {
      case 'admin':
        return 'Administrador';
      case 'recepcionista':
        return 'Recepcionista';
      case 'veterinario':
        return 'Veterinario';
      default:
        return role.charAt(0).toUpperCase() + role.slice(1).toLowerCase();
    }
  }

  onEstadoFiltroChange(): void {
    this.filtrarEmpleados();
  }

  limpiarBusqueda(): void {
    this.searchTerm = '';
    this.filtrarEmpleados();
  }

  limpiarTodosFiltros(): void {
    this.searchTerm = '';
    this.estadoFiltro = 'todos';
    this.filtrarEmpleados();
  }

  get totalEmpleadosFiltrados(): number {
    return this.empleadosFiltrados.length;
  }

  get totalEmpleados(): number {
    return this.empleados.length;
  }

  get tieneFiltroActivo(): boolean {
    return this.searchTerm.trim().length > 0 || this.estadoFiltro !== 'todos';
  }

  get tieneBusquedaActiva(): boolean {
    return this.searchTerm.trim().length > 0;
  }

  get tieneEstadoFiltroActivo(): boolean {
    return this.estadoFiltro !== 'todos';
  }
}
