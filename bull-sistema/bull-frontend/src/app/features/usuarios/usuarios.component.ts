import { Component, OnInit, OnDestroy } from '@angular/core';
import { listarUserDTO } from './dto/users.respuestas.dto';
import { UsuariosService } from '../../services/usuarios.service';
import { Router } from '@angular/router';
import Swal from 'sweetalert2';
import { StatusUser } from '../../commom/enums/estados.enum';
import { RoleUser } from '../../commom/enums/roles.enum';

@Component({
  selector: 'app-usuarios',
  templateUrl: './usuarios.component.html',
  styleUrl: './usuarios.component.css'
})
export class UsuariosComponent implements OnInit, OnDestroy {
  usuarios: listarUserDTO[] = [];
  usuariosFiltrados: listarUserDTO[] = [];
  searchTerm: string = '';
  estadoFiltro: string = 'todos';
  loading = false;
  actionLoading: { [key: number]: boolean } = {};

  // Modal para cambiar rol
  modalRol = {
    visible: false,
    usuario: null as listarUserDTO | null,
    rolSeleccionado: '',
    loading: false
  };

  // Enum para usar en el template
  RoleUser = RoleUser;

  // Opciones de roles disponibles
  rolesDisponibles = [
    { value: RoleUser.RECEPCIONISTA, label: 'Recepcionista', icon: 'fas fa-user', description: 'Acceso de recepcionista' },
    { value: RoleUser.VETERINARIO, label: 'Veterinario', icon: 'fas fa-user-md', description: 'Acceso de veterinario' },
    { value: RoleUser.ADMIN, label: 'Administrador', icon: 'fas fa-crown', description: 'Acceso completo al sistema' }
  ];

  // Opciones para el filtro de estado
    estadosDisponibles = [
        { value: 'todos', label: 'Todos los estados' },
          ...Object.values(StatusUser).map(estado => ({
          value: estado,
          label: estado.charAt(0).toUpperCase() + estado.slice(1).toLowerCase()
        }))
    ];

  getRoleLabel(role: string): string {
    switch (role.toLowerCase()) {
      case 'admin':
        return 'Administrador';
      case 'veterinario':
        return 'Veterinario';
      case 'recepcionista':
        return 'Recepcionista';
      default:
        return role.charAt(0).toUpperCase() + role.slice(1).toLowerCase();
    }
  }

  constructor(
    private userService: UsuariosService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.cargarUsuarios();
  }

  cargarUsuarios() {
    this.loading = true;
    this.userService.listarUsuarios().subscribe({
      next: (data) => {
        this.usuarios = data;
        this.usuariosFiltrados = [...data];
        this.loading = false;
      },
      error: (error) => {
        console.error('Error al cargar usuarios', error);
        this.loading = false;
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: 'No se pudieron cargar los usuarios'
        });
      }
    });
  }

  filtrarUsuarios() {
    let usuariosFiltrados = [...this.usuarios];

    // Aplicar filtro de estado primero
    if (this.estadoFiltro !== 'todos') {
      usuariosFiltrados = usuariosFiltrados.filter(usuario =>
        usuario.estado === this.estadoFiltro
      );
    }

    // Aplicar filtro de búsqueda de texto
    if (this.searchTerm.trim()) {
      const termino = this.searchTerm.toLowerCase().trim();
      usuariosFiltrados = usuariosFiltrados.filter(usuario => {
        // Buscar por nombre (verificar que existe y no es null)
        const nombreMatch = usuario.nombre &&
          usuario.nombre.toLowerCase().includes(termino);

        // Buscar por email (verificar que existe y no es null)
        const emailMatch = usuario.email &&
          usuario.email.toLowerCase().includes(termino);

        // Buscar por DNI (verificar que existe y no es null)
        const dniMatch = usuario.dni && usuario.dni !== 'No asignado' &&
          usuario.dni.toString().includes(termino);

        // Buscar por cargo (verificar que existe y no es null)
        const cargoMatch = usuario.cargo && usuario.cargo !== 'No asignado' &&
          usuario.cargo.toLowerCase().includes(termino);

        // Buscar por rol
        const roleMatch = usuario.role &&
          usuario.role.toLowerCase().includes(termino);

        // Buscar por estado
        const estadoMatch = usuario.estado &&
          (usuario.estado.toLowerCase().includes(termino) ||
           this.getEstadoLabel(usuario.estado).toLowerCase().includes(termino));

        // Buscar por ID
        const idMatch = usuario.id.toString().includes(termino);

        return nombreMatch || emailMatch || dniMatch || cargoMatch ||
               roleMatch || estadoMatch || idMatch;
      });
    }

    this.usuariosFiltrados = usuariosFiltrados;
  }

  getEstadoLabel(estado: string): string {
    switch (estado.toLowerCase()) {
      case 'active':
        return 'Activo';
      case 'baneado':
        return 'Baneado';
      case 'deshabilitado':
        return 'Deshabilitado';
      default:
        return estado;
    }
  }

  agregarUsuario() {
    this.router.navigate(['/home/personal/listarEmpleados']);
  }

  abrirModalRol(usuario: listarUserDTO) {
    this.modalRol.usuario = usuario;
    this.modalRol.rolSeleccionado = usuario.role;
    this.modalRol.visible = true;
    this.modalRol.loading = false;
  }

  cerrarModalRol() {
    this.modalRol.visible = false;
    this.modalRol.usuario = null;
    this.modalRol.rolSeleccionado = '';
    this.modalRol.loading = false;
  }

  async cambiarRol() {
    if (!this.modalRol.usuario || !this.modalRol.rolSeleccionado) {
      return;
    }

    // Si el rol no ha cambiado, cerrar modal
    if (this.modalRol.rolSeleccionado === this.modalRol.usuario.role) {
      this.cerrarModalRol();
      return;
    }

    const rolLabel = this.rolesDisponibles.find(r => r.value === this.modalRol.rolSeleccionado)?.label || this.modalRol.rolSeleccionado;

    const result = await Swal.fire({
      title: '¿Cambiar rol de usuario?',
      html: `
        <div style="text-align: left; margin: 20px 0;">
          <p><strong>Usuario:</strong> ${this.modalRol.usuario.email}</p>
          <p><strong>Rol actual:</strong> ${this.modalRol.usuario.role === RoleUser.ADMIN ? 'Administrador' : 'Usuario'}</p>
          <p><strong>Nuevo rol:</strong> ${rolLabel}</p>
        </div>
        <p style="color: #856404; background: #fff3cd; padding: 10px; border-radius: 5px; margin-top: 15px;">
          <i class="fas fa-exclamation-triangle"></i> Este cambio afectará los permisos del usuario inmediatamente.
        </p>
      `,
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#1565c0',
      cancelButtonColor: '#6c757d',
      confirmButtonText: 'Sí, cambiar rol',
      cancelButtonText: 'Cancelar'
    });

    if (result.isConfirmed) {
      this.modalRol.loading = true;

      this.userService.cambiarRol(this.modalRol.usuario.id, this.modalRol.rolSeleccionado).subscribe({
        next: (response) => {
          // Actualizar el usuario en la lista local
          const index = this.usuarios.findIndex(u => u.id === this.modalRol.usuario!.id);
          if (index !== -1) {
            this.usuarios[index].role = this.modalRol.rolSeleccionado as RoleUser;
          }

          // Actualizar en la lista filtrada también
          const filteredIndex = this.usuariosFiltrados.findIndex(u => u.id === this.modalRol.usuario!.id);
          if (filteredIndex !== -1) {
            this.usuariosFiltrados[filteredIndex].role = this.modalRol.rolSeleccionado as RoleUser;
          }

          this.cerrarModalRol();

          Swal.fire({
            icon: 'success',
            title: '¡Rol actualizado!',
            text: response.message || `El rol de ${this.modalRol.usuario!.nombre} ha sido actualizado correctamente.`,
            timer: 3000,
            showConfirmButton: false
          });
        },
        error: (error) => {
          this.modalRol.loading = false;
          console.error('Error al cambiar rol:', error);

          Swal.fire({
            icon: 'error',
            title: 'Error al cambiar rol',
            text: error.error?.message || 'No se pudo cambiar el rol del usuario. Inténtalo nuevamente.',
            confirmButtonColor: '#dc3545'
          });
        }
      });
    }
  }

  async toggleEstadoUsuario(usuario: listarUserDTO) {
    const nuevoEstado = usuario.estado === StatusUser.ACTIVE ? StatusUser.DESHABILITADO : StatusUser.ACTIVE;
    const accion = nuevoEstado === StatusUser.ACTIVE ? 'activar' : 'desactivar';

    const result = await Swal.fire({
      title: `¿${accion.charAt(0).toUpperCase() + accion.slice(1)} usuario?`,
      text: `¿Estás seguro de que deseas ${accion} a ${usuario.nombre}?`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: nuevoEstado === StatusUser.ACTIVE ? '#28a745' : '#dc3545',
      cancelButtonColor: '#6c757d',
      confirmButtonText: `Sí, ${accion}`,
      cancelButtonText: 'Cancelar'
    });

    if (result.isConfirmed) {
      // Mostrar estado de carga para este usuario específico
      this.actionLoading[usuario.id] = true;

      this.userService.cambiarEstado(usuario.id, nuevoEstado).subscribe({
        next: () => {
          // Actualizar el usuario específico en la lista local sin recargar todo
          this.actualizarUsuarioLocal(usuario.id, { estado: nuevoEstado });

          this.actionLoading[usuario.id] = false;

          Swal.fire({
            icon: 'success',
            title: 'Estado actualizado',
            text: `El usuario ha sido ${nuevoEstado === StatusUser.ACTIVE ? 'activado' : 'desactivado'} correctamente`,
            timer: 2000,
            showConfirmButton: false
          });
        },
        error: (error) => {
          this.actionLoading[usuario.id] = false;
          console.error('Error al cambiar estado de usuario', error);
          Swal.fire({
            icon: 'error',
            title: 'Error',
            text: error.error?.message || 'No se pudo cambiar el estado del usuario'
          });
        }
      });
    }
  }

  async eliminarUsuario(usuario: listarUserDTO) {
    const result = await Swal.fire({
      title: '¿Eliminar usuario?',
      text: `¿Estás seguro de que deseas eliminar a ${usuario.nombre}? Esta acción no se puede deshacer.`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#dc3545',
      cancelButtonColor: '#6c757d',
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar'
    });

    if (result.isConfirmed) {
      // Mostrar estado de carga para este usuario específico
      this.actionLoading[usuario.id] = true;

      this.userService.eliminarUsuario(usuario.id).subscribe({
        next: () => {
          // Eliminar el usuario de la lista local sin recargar todo
          this.eliminarUsuarioLocal(usuario.id);

          this.actionLoading[usuario.id] = false;

          Swal.fire({
            icon: 'success',
            title: 'Usuario eliminado',
            text: 'El usuario ha sido eliminado correctamente',
            timer: 2000,
            showConfirmButton: false
          });
        },
        error: (error) => {
          this.actionLoading[usuario.id] = false;
          console.error('Error al eliminar usuario', error);
          Swal.fire({
            icon: 'error',
            title: 'Error',
            text: error.error?.message || 'No se pudo eliminar el usuario'
          });
        }
      });
    }
  }


  private actualizarUsuarioLocal(usuarioId: number, cambios: Partial<listarUserDTO>): void {
    const indexUsuarios = this.usuarios.findIndex(u => u.id === usuarioId);
    if (indexUsuarios !== -1) {
      this.usuarios[indexUsuarios] = { ...this.usuarios[indexUsuarios], ...cambios };
    }

    const indexFiltrados = this.usuariosFiltrados.findIndex(u => u.id === usuarioId);
    if (indexFiltrados !== -1) {
      this.usuariosFiltrados[indexFiltrados] = { ...this.usuariosFiltrados[indexFiltrados], ...cambios };
    }
  }

  private eliminarUsuarioLocal(usuarioId: number): void {
    // Eliminar de la lista principal
    this.usuarios = this.usuarios.filter(u => u.id !== usuarioId);

    // Eliminar de la lista filtrada
    this.usuariosFiltrados = this.usuariosFiltrados.filter(u => u.id !== usuarioId);
  }

  isActionLoading(usuarioId: number): boolean {
    return this.actionLoading[usuarioId] || false;
  }

  actualizarListaOptimizada(): void {
    if (this.loading) return; // Evitar múltiples llamadas

    this.loading = true;
    this.userService.listarUsuarios().subscribe({
      next: (data) => {
        // Mantener la búsqueda actual
        const searchTermActual = this.searchTerm;

        this.usuarios = data;

        // Aplicar el filtro existente
        if (searchTermActual) {
          this.searchTerm = searchTermActual;
          this.filtrarUsuarios();
        } else {
          this.usuariosFiltrados = [...data];
        }

        this.loading = false;

        // Feedback visual de actualización exitosa
        this.mostrarFeedbackActualizacion();
      },
      error: (error) => {
        console.error('Error al actualizar usuarios', error);
        this.loading = false;
      }
    });
  }

  private mostrarFeedbackActualizacion(): void {
    // Feedback sutil sin interrumpir la experiencia del usuario
    console.log('Lista de usuarios actualizada correctamente');

    // Opcional: Mostrar un toast muy sutil
    const Toast = Swal.mixin({
      toast: true,
      position: 'top-end',
      showConfirmButton: false,
      timer: 1500,
      timerProgressBar: true,
      didOpen: (toast) => {
        toast.addEventListener('mouseenter', Swal.stopTimer)
        toast.addEventListener('mouseleave', Swal.resumeTimer)
      }
    });

    Toast.fire({
      icon: 'success',
      title: 'Lista actualizada'
    });
  }

  actualizarUsuarios(): void {
    this.actualizarListaOptimizada();
  }

  onEstadoFiltroChange(): void {
    this.filtrarUsuarios();
  }

  limpiarBusqueda(): void {
    this.searchTerm = '';
    this.filtrarUsuarios();
  }

  limpiarTodosFiltros(): void {
    this.searchTerm = '';
    this.estadoFiltro = 'todos';
    this.filtrarUsuarios();
  }

  get totalUsuariosFiltrados(): number {
    return this.usuariosFiltrados.length;
  }

  get totalUsuarios(): number {
    return this.usuarios.length;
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

  destacarTermino(texto: string): string {
    if (!this.tieneFiltroActivo || !texto) {
      return texto;
    }

    const termino = this.searchTerm.trim();
    const regex = new RegExp(`(${termino})`, 'gi');
    return texto.replace(regex, '<mark class="search-highlight">$1</mark>');
  }

  ngOnDestroy(): void {
    this.actionLoading = {};
    this.loading = false;
  }
}
