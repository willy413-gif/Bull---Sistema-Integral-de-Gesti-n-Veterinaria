import { Component, OnInit } from '@angular/core';
import { DellaCompraService } from '../../../services/della-compra.service';
import { OrdenCompraServiceService } from '../../../services/orden-compra-service.service';
import { ProveedorService } from '../../../services/proveedor.service';
import { ListarDetalleCompraDto, ListarOrdenCompraDto } from '../dto/compras.respuestas.dto';
import { ListarProveedorDto } from '../../proveedores/dto/proveedor.repuesta.dto';
import { ActivatedRoute, Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import Swal from 'sweetalert2';
import { estadoDetalleCompra, estadoEmpleado, estadoProveedor } from '../../../commom/enums/estados.enum';
import { tipoUnidadCompra, tipoCompra } from '../../../commom/enums/tipos.enum';
import { AgregarDetalleAOrdenDto, ProcesarDetalleCompraDto } from '../dto/compras.envios.dto';
import { EmpleadosService } from '../../../services/empleados.service';
import { ListarEmpleadoDto } from '../../empleados/dto/empleado.repuestas.dto';
import { TokenService } from '../../../services/token.service';
import { OrdenCompraModel } from '../../../commom/pdf-modelos/orden-compra.model';
import { PdfPreviewService } from '../../../services/pdf-preview.service';

@Component({
  selector: 'app-listar-detalles-compra',
  templateUrl: './listar-detalles-compra.component.html',
  styleUrl: './listar-detalles-compra.component.css'
})
export class ListarDetallesCompraComponent implements OnInit {

  // Propiedades principales
  public detallesCompra: ListarDetalleCompraDto[] = [];
  public misTareasData: ListarDetalleCompraDto[] = [];
  public ordenCompra!: ListarOrdenCompraDto;
  public ordenId!: number;
  public loading = false;
  public loadingMisTareas = false;

  // Estados disponibles
  public EstadoDetalleCompra = estadoDetalleCompra;
  public TipoUnidadCompra = tipoUnidadCompra;

  // Tabs y filtros
  public tabActivo: string = 'disponibles';
  public terminoBusqueda = '';
  public estadoFiltroAdmin = 'todos';

  // Control de admin (TODO: obtener desde servicio de auth)
  public esAdmin = false; // Inicializar como false

  // Formularios y modales
  public procesarForm!: FormGroup;
  public showProcesarModal = false;
  public detalleSeleccionado!: ListarDetalleCompraDto;
  public modalLoading = false;

  // Proveedores cargados desde el servicio
  public proveedores: ListarProveedorDto[] = [];

  // Empleados cargados desde el servicio
  public empleados: ListarEmpleadoDto[] = [];

  // Propiedades para el select con búsqueda de proveedores
  public proveedoresFiltrados: ListarProveedorDto[] = [];
  public busquedaProveedor = '';
  public showProveedorDropdown = false;
  public proveedorSeleccionado: ListarProveedorDto | null = null;

  // Propiedades para el modal de asignación
  public showAsignacionModal = false;
  public detalleParaAsignar: ListarDetalleCompraDto | null = null;
  public empleadoSeleccionado: ListarEmpleadoDto | null = null;
  public asignacionLoading = false;

  // Propiedades para el modal de actualización
  public showActualizarModal = false;
  public detalleParaActualizar: ListarDetalleCompraDto | null = null;
  public actualizarForm!: FormGroup;
  public actualizarLoading = false;

  //presupuesto
  public presupuesto: number = 0;

  constructor(
    private route: ActivatedRoute,
    private formBuilder: FormBuilder,
    private router: Router,
    private dellaCompraService: DellaCompraService,
    private ordenCompraService: OrdenCompraServiceService,
    private proveedorService: ProveedorService,
    private empleadosService: EmpleadosService,
    private tokenService: TokenService,
    private pdfPreviewService: PdfPreviewService
  ) {
    this.initializeForms();
  }

  ngOnInit(): void {
    // Verificar si el usuario es admin
    this.verificarRolAdmin();

    this.ordenId = Number(this.route.snapshot.paramMap.get('id'));
    this.cargarDatosOrden();
    this.cargarMisTareas();
    this.cargarDatosCompletos();
    this.cargarProveedores();
    this.cargarEmpleados();
  }

  // Verificación de rol de admin
  private verificarRolAdmin(): void {
    const userRole = this.tokenService.getRoleUser();
    this.esAdmin = userRole === 'admin';
  }

  // Inicialización
  private initializeForms(): void {
    this.procesarForm = this.formBuilder.group({
      costo_unidad: ['', [Validators.required, Validators.min(0.01)]],
      costo_total: ['', [Validators.required, Validators.min(0.01)]],
      proveedorId: ['', Validators.required]
    });

    this.actualizarForm = this.formBuilder.group({
      unidad: ['', Validators.required],
      cantidad: ['', [Validators.required, Validators.min(1)]]
    });

    // Calcular costo total automáticamente
    this.procesarForm.get('costo_unidad')?.valueChanges.subscribe((costoUnidad) => {
      if (costoUnidad && this.detalleSeleccionado) {
        const costoTotal = costoUnidad * this.detalleSeleccionado.cantidad;
        this.procesarForm.patchValue({ costo_total: costoTotal }, { emitEvent: false });
      }
    });
  }

  private cargarDatosOrden(): void {
    const navigation = this.router.getCurrentNavigation();
    const state = navigation?.extras?.state || history.state;

    if (state && state['orden']) {
      this.ordenCompra = state['orden'];
    } else {
      this.ordenCompraService.getOrdenCompraById(this.ordenId).subscribe({
        next: (orden) => {
          this.ordenCompra = orden;
        },
        error: (error) => {
          console.error('Error al cargar datos de la orden:', error);
        }
      });
    }
  }

  private cargarMisTareas(): void {
    this.loadingMisTareas = true;
    this.dellaCompraService.listarMisDetallesCompra(this.ordenId).subscribe({
      next: (data) => {
        this.misTareasData = data;
        this.loadingMisTareas = false;
      },
      error: (error) => {
        console.error('Error al cargar mis detalles de compra:', error);
        this.loadingMisTareas = false;
        Swal.fire('Error', 'No se pudieron cargar mis detalles', 'error');
      }
    });
  }

  private asignarDetalleCompra(detalleId:number, encargadoId:number):void{
    this.dellaCompraService.asignarDetalleCompra(detalleId, encargadoId).subscribe({
      next: (response) => {
        Swal.fire('¡Éxito!', 'Detalle asignado correctamente', 'success');
        this.listarDetalles();
        this.cargarMisTareas();
      },
      error: (error) => {
        console.error('Error al asignar detalle:', error);
        Swal.fire('Error', 'No se pudo asignar el detalle', 'error');
      }
    });
  }

  private cargarEmpleados(): void {
    this.empleadosService.listarEmpleados().subscribe({
      next: (data) => {
        this.empleados = data.filter(empleado => empleado.estado === estadoEmpleado.ACTIVO && empleado.user !== "no asignado");
      },
      error: (error) => {
        console.error('Error al cargar empleados:', error);
      }
    });
  }

  private cargarProveedores(): void {
    this.proveedorService.listarProveedores().subscribe({
      next: (data) => {
        this.proveedores = data.filter(proveedor => proveedor.estado !== estadoProveedor.INACTIVO);
        this.proveedoresFiltrados = [...this.proveedores];
      },
      error: (error) => {
        console.error('Error al cargar proveedores:', error);
        // No mostrar error crítico, solo log
      }
    });
  }

  private listarDetalles(): void {
    this.dellaCompraService.listarDetallesCompra(this.ordenId).subscribe({
      next: (data) => {
        this.detallesCompra = data;
        this.loading = false;
      },
      error: (error) => {
        console.error('Error al cargar detalles de compra:', error);
        this.loading = false;
        Swal.fire('Error', 'No se pudieron cargar los detalles', 'error');
      }
    });
  }

  private presupuestoDisponible():void{
    this.ordenCompraService.presupuestoDisponible(this.ordenId).subscribe({
      next: (data) => {
        this.presupuesto = data.disponible;
      },
      error: (error) => {
        console.error('Error al obtener presupuesto disponible:', error);
      }
    });
  }

  // Getters para filtrar detalles por estado

  private cargarDatosCompletos(): void {
    this.loading = true;
    this.listarDetalles();
    this.presupuestoDisponible();
  }

  get detallesDisponibles(): ListarDetalleCompraDto[] {
    return this.detallesCompra.filter(detalle =>
      detalle.estado === this.EstadoDetalleCompra.NO_ASIGNADA &&
      this.coincideBusqueda(detalle)
    );
  }

  get misTareas(): ListarDetalleCompraDto[] {
    return this.misTareasData.filter(detalle =>
      detalle.estado === this.EstadoDetalleCompra.ASIGNADA &&
      this.coincideBusqueda(detalle)
    );
  }

  get detallesCompletados(): ListarDetalleCompraDto[] {
    return this.misTareasData.filter(detalle =>
      detalle.estado === this.EstadoDetalleCompra.COMPLETADA &&
      this.coincideBusqueda(detalle)
    );
  }

  get detallesCancelados(): ListarDetalleCompraDto[] {
    return this.misTareasData.filter(detalle =>
      detalle.estado === this.EstadoDetalleCompra.CANCELADA &&
      this.coincideBusqueda(detalle)
    );
  }

  // Getter para todos los detalles con filtro de admin
  get todosLosDetalles(): ListarDetalleCompraDto[] {
    let detallesFiltrados = this.detallesCompra.filter(detalle =>
      this.coincideBusqueda(detalle)
    );

    // Filtrar por estado seleccionado
    if (this.estadoFiltroAdmin !== 'todos') {
      detallesFiltrados = detallesFiltrados.filter(detalle =>
        detalle.estado === this.estadoFiltroAdmin
      );
    }

    return detallesFiltrados;
  }

  // Estados disponibles para el filtro de admin
  get estadosDisponiblesAdmin() {
    return [
      { value: 'todos', label: 'Todos los estados' },
      ...Object.values(estadoDetalleCompra).map(estado => ({
            value: estado,
            label: estado.charAt(0).toUpperCase() + estado.slice(1).toLowerCase()
    })),];
  }

  private coincideBusqueda(detalle: ListarDetalleCompraDto): boolean {
    if (!this.terminoBusqueda.trim()) return true;

    const termino = this.terminoBusqueda.toLowerCase();
    return detalle.id.toString().includes(termino) ||
           detalle.item_tipo.toLowerCase().includes(termino) ||
           detalle.nombre_item.toLowerCase().includes(termino) ||
           detalle.unidad.toLowerCase().includes(termino);
  }

  // Métodos de acción
  public asignarmeDetalle(detalle: ListarDetalleCompraDto): void {
    Swal.fire({
      title: '¿Asignarte esta tarea?',
      text: `¿Deseas asignarte el detalle #${detalle.id}?`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Sí, asignar',
      cancelButtonText: 'Cancelar'
    }).then((result) => {
      if (result.isConfirmed) {
        this.dellaCompraService.asignarmeEncargado(detalle.id).subscribe({
          next: (response) => {
            Swal.fire('¡Éxito!', response.mensaje, 'success');
            this.listarDetalles();
            this.cargarMisTareas();
          },
          error: (error) => {
            console.error('Error al asignar detalle:', error);
            Swal.fire('Error', 'No se pudo asignar el detalle', 'error');
          }
        });
      }
    });
  }

  public desasignarDetalle(detalle: ListarDetalleCompraDto): void {
    Swal.fire({
      title: '¿Desasignar tarea?',
      text: `¿Deseas desasignarte del detalle #${detalle.id}?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Sí, desasignar',
      cancelButtonText: 'Cancelar'
    }).then((result) => {
      if (result.isConfirmed) {
        this.dellaCompraService.desasignarDetalleCompra(detalle.id).subscribe({
          next: (response) => {
            Swal.fire('¡Éxito!', response.mensaje, 'success');
            this.listarDetalles();
            this.cargarMisTareas();
          },
          error: (error) => {
            console.error('Error al desasignar detalle:', error);
            Swal.fire('Error', 'No se pudo desasignar el detalle', 'error');
          }
        });
      }
    });
  }

  public abrirModalProcesar(detalle: ListarDetalleCompraDto): void {
    this.detalleSeleccionado = detalle;
    this.showProcesarModal = true;
    this.procesarForm.reset();
  }

  public cerrarModalProcesar(): void {
    this.showProcesarModal = false;
    this.detalleSeleccionado = null!;
    this.procesarForm.reset();
    // Limpiar estado del select de proveedores
    this.proveedorSeleccionado = null;
    this.busquedaProveedor = '';
    this.showProveedorDropdown = false;
    this.proveedoresFiltrados = [...this.proveedores];
  }

  public procesarDetalle(): void {
    if (this.procesarForm.valid) {
      this.modalLoading = true;

      const data: ProcesarDetalleCompraDto = {
        costo_unidad: this.procesarForm.value.costo_unidad,
        costo_total: this.procesarForm.value.costo_total,
        proveedorId: this.procesarForm.value.proveedorId
      };

      this.dellaCompraService.procesarDetalleCompra(this.detalleSeleccionado.id, data).subscribe({
        next: (response) => {
          this.modalLoading = false;
          this.cerrarModalProcesar();
          Swal.fire('¡Éxito!', response.mensaje, 'success');
          this.listarDetalles();
          this.cargarMisTareas();
          this.presupuestoDisponible(); // Actualizar presupuesto disponible
        },
        error: (error) => {
          this.modalLoading = false;
          Swal.fire({
            title: 'Error',
            text: error.error?.mensaje || 'presupuesto excedido',
            icon: 'error',
            confirmButtonColor: '#ef4444'
          });
        }
      });
    } else {
      this.markFormGroupTouched();
    }
  }

  private markFormGroupTouched(): void {
    Object.keys(this.procesarForm.controls).forEach(key => {
      const control = this.procesarForm.get(key);
      control?.markAsTouched();
    });
  }

  // Validación de formularios
  public isFieldInvalid(fieldName: string): boolean {
    const field = this.procesarForm.get(fieldName);
    return !!(field && field.invalid && field.touched);
  }

  public getFieldError(fieldName: string): string {
    const field = this.procesarForm.get(fieldName);
    if (field?.errors) {
      if (field.errors['required']) return `${fieldName} es requerido`;
      if (field.errors['min']) return `${fieldName} debe ser mayor a 0`;
    }
    return '';
  }

  public cambiarTab(tab: string): void {
    this.tabActivo = tab;
    // Cargar mis tareas cuando se accede a cualquier tab relacionado con mis tareas
    if ((tab === 'mis-tareas' || tab === 'completadas' || tab === 'canceladas') && this.misTareasData.length === 0) {
      this.cargarMisTareas();
    }
  }

  public cambiarFiltroAdmin(): void {

  }

  public limpiarBusqueda(): void {
    this.terminoBusqueda = '';
  }

  public volverAtras(): void {
    this.router.navigate(['/home/compras/ordenCompra/listar']);
  }

  public recargarDatos(): void {
    this.loading = true;
    this.listarDetalles();
    // Recargar mis tareas si estamos en cualquier sección relacionada
    if (this.tabActivo === 'mis-tareas' || this.tabActivo === 'completadas' || this.tabActivo === 'canceladas') {
      this.cargarMisTareas();
    }
  }

  // Métodos auxiliares
  public getEstadoBadgeClass(estado: string): string {
    switch (estado) {
      case this.EstadoDetalleCompra.NO_ASIGNADA:
        return 'badge-disponible';
      case this.EstadoDetalleCompra.ASIGNADA:
        return 'badge-asignada';
      case this.EstadoDetalleCompra.COMPLETADA:
        return 'badge-completada';
      case this.EstadoDetalleCompra.CANCELADA:
        return 'badge-cancelada';
      default:
        return 'badge-default';
    }
  }

  public tieneEncargado(encargado: string | null | undefined): boolean {
    return encargado != null && encargado.trim() !== '';
  }

  public tieneProveedor(proveedor: string | null | undefined): boolean {
    return proveedor != null && proveedor.trim() !== '';
  }

  public getTipoIcon(tipo: string): string {
    return tipo.toLowerCase() === 'producto' ? 'fas fa-box' : 'fas fa-tools';
  }

  public calcularPorcentajeProgreso(): number {
    if (!this.detallesCompra || this.detallesCompra.length === 0) return 0;

    // Contar todos los detalles completados de la orden, no solo los del usuario actual
    const completados = this.detallesCompra.filter(detalle =>
      detalle.estado === this.EstadoDetalleCompra.COMPLETADA
    ).length;
    const total = this.detallesCompra.length;
    return Math.round((completados / total) * 100);
  }

  public obtenerEstadoProgreso(): string {
    const porcentaje = this.calcularPorcentajeProgreso();

    if (porcentaje === 0) return 'Sin iniciar';
    if (porcentaje < 25) return 'Iniciado';
    if (porcentaje < 50) return 'En progreso';
    if (porcentaje < 75) return 'Avanzado';
    if (porcentaje < 100) return 'Casi completo';
    return 'Completado';
  }

  public editarDetalle(id: number, detalle: AgregarDetalleAOrdenDto): void {
      this.dellaCompraService.actulizarDetalleCompra(id, detalle).subscribe({
        next: (response) => {
          Swal.fire('¡Éxito!', 'Detalle editado correctamente', 'success');
        },
        error: (error) => {
          console.error('Error al editar detalle:', error);
          Swal.fire('Error', 'No se pudo editar el detalle', 'error');
        }
      });
  }

  public gestionarAsignacion(detalle: ListarDetalleCompraDto): void {
    if (detalle.estado === this.EstadoDetalleCompra.NO_ASIGNADA) {
      this.abrirModalAsignacion(detalle);
    } else if (detalle.estado === this.EstadoDetalleCompra.ASIGNADA) {
      // Mostrar opciones para reasignar o desasignar
      Swal.fire({
        title: '¿Qué desea hacer?',
        text: `El detalle #${detalle.id} ya está asignado`,
        icon: 'question',
        showCancelButton: true,
        showDenyButton: true,
        confirmButtonText: 'Reasignar a otro empleado',
        denyButtonText: 'Desasignar',
        cancelButtonText: 'Cancelar',
        confirmButtonColor: '#3b82f6',
        denyButtonColor: '#ef4444'
      }).then((result) => {
        if (result.isConfirmed) {
          this.abrirModalAsignacion(detalle);
        } else if (result.isDenied) {
          this.desasignarDetalle(detalle);
        }
      });
    }
  }

  public abrirModalAsignacion(detalle: ListarDetalleCompraDto): void {
    this.detalleParaAsignar = detalle;
    this.empleadoSeleccionado = null;
    this.showAsignacionModal = true;
  }

  public cerrarModalAsignacion(): void {
    this.showAsignacionModal = false;
    this.detalleParaAsignar = null;
    this.empleadoSeleccionado = null;
  }

  public confirmarAsignacion(): void {
    if (!this.empleadoSeleccionado || !this.detalleParaAsignar) {
      Swal.fire('Error', 'Debe seleccionar un empleado', 'error');
      return;
    }

    this.asignacionLoading = true;

    this.asignarDetalleCompra(this.detalleParaAsignar.id, this.empleadoSeleccionado.id);

    this.asignacionLoading = false;
    this.cerrarModalAsignacion();
  }

  public seleccionarEmpleado(empleado: ListarEmpleadoDto): void {
    this.empleadoSeleccionado = empleado;
  }

  public compararEmpleados(e1: ListarEmpleadoDto, e2: ListarEmpleadoDto): boolean {
    return e1 && e2 ? e1.id === e2.id : e1 === e2;
  }

  public eliminarDetalle(detalle: ListarDetalleCompraDto): void {
    Swal.fire({
      title: '¿Eliminar detalle?',
      text: `¿Estás seguro de que deseas eliminar el detalle #${detalle.id}? Esta acción no se puede deshacer.`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar',
      confirmButtonColor: '#ef4444'
    }).then((result) => {
      if (result.isConfirmed) {
        this.dellaCompraService.eliminarDetalleCompra(detalle.id).subscribe({
          next: (response) => {
            Swal.fire('¡Eliminado!', response.mensaje, 'success');
            this.listarDetalles();
            this.cargarMisTareas();
          },
          error: (error) => {
            console.error('Error al eliminar detalle:', error);
            Swal.fire('Error', 'No se pudo eliminar el detalle', 'error');
          }
        });
      }
    });
  }

  // Métodos para el select con búsqueda de proveedores
  public filtrarProveedores(): void {
    console.log('Filtrando proveedores con busqueda:', this.busquedaProveedor);
    console.log('Proveedores disponibles:', this.proveedores.length);

    if (!this.busquedaProveedor || !this.busquedaProveedor.trim()) {
      this.proveedoresFiltrados = [...this.proveedores];
    } else {
      const busqueda = this.busquedaProveedor.toLowerCase().trim();
      this.proveedoresFiltrados = this.proveedores.filter(proveedor => {
        const nombreMatch = proveedor.nombre?.toLowerCase().includes(busqueda);
        const especialidadMatch = proveedor.especialidad?.toLowerCase().includes(busqueda);
        return nombreMatch || especialidadMatch;
      });
    }

    console.log('Proveedores filtrados:', this.proveedoresFiltrados.length);
  }

  public seleccionarProveedor(proveedor: ListarProveedorDto): void {
    this.proveedorSeleccionado = proveedor;
    this.busquedaProveedor = proveedor.nombre;
    this.showProveedorDropdown = false;
    this.procesarForm.patchValue({ proveedorId: proveedor.id });
  }

  public onProveedorInputFocus(): void {
    console.log('Input focused - mostrando dropdown');
    this.showProveedorDropdown = true;
    this.filtrarProveedores();
  }

  public onProveedorInputBlur(): void {
    console.log('Input blur - ocultando dropdown con delay');
    // Delay para permitir el click en una opción
    setTimeout(() => {
      this.showProveedorDropdown = false;
    }, 300);
  }

  public limpiarSeleccionProveedor(): void {
    this.proveedorSeleccionado = null;
    this.busquedaProveedor = '';
    this.procesarForm.patchValue({ proveedorId: '' });
    this.filtrarProveedores();
  }

  // ======= MÉTODOS PARA MODAL DE ACTUALIZACIÓN =======

  public abrirModalActualizar(detalle: ListarDetalleCompraDto): void {
    this.detalleParaActualizar = detalle;
    this.actualizarForm.patchValue({
      unidad: detalle.unidad,
      cantidad: detalle.cantidad
    });
    this.showActualizarModal = true;
  }

  public cerrarModalActualizar(): void {
    this.showActualizarModal = false;
    this.detalleParaActualizar = null;
    this.actualizarForm.reset();
    this.actualizarLoading = false;
  }

  public confirmarActualizacion(): void {
    if (this.actualizarForm.invalid || !this.detalleParaActualizar) {
      return;
    }

    this.actualizarLoading = true;

    const datosActualizar: AgregarDetalleAOrdenDto = {
      item_id: this.detalleParaActualizar.item_id,
      item_tipo: this.detalleParaActualizar.item_tipo as tipoCompra,
      unidad: this.actualizarForm.value.unidad,
      cantidad: this.actualizarForm.value.cantidad
    };

    this.dellaCompraService.actulizarDetalleCompra(this.detalleParaActualizar.id, datosActualizar)
      .subscribe({
        next: (response) => {
          Swal.fire({
            title: '¡Éxito!',
            text: response.mensaje,
            icon: 'success',
            confirmButtonColor: '#3b82f6'
          });
          this.cerrarModalActualizar();
          this.cargarDatosCompletos();
        },
        error: (error) => {
          console.error('Error al actualizar detalle:', error);
          Swal.fire({
            title: 'Error',
            text: 'No se pudo actualizar el detalle de compra',
            icon: 'error',
            confirmButtonColor: '#ef4444'
          });
          this.actualizarLoading = false;
        }
      });
  }

  public obtenerTiposUnidad(): Array<{key: string, value: string, label: string}> {
    return Object.entries(this.TipoUnidadCompra).map(([key, value]) => ({
      key,
      value,
      label: this.obtenerLabelTipoUnidad(value)
    }));
  }

  private obtenerLabelTipoUnidad(tipo: string): string {
    const labels: { [key: string]: string } = {
      'unidad': 'Unidad',
      'blister': 'Blister',
      'caja': 'Caja',
      'hora': 'Hora',
      'dia': 'Día',
      'mes': 'Mes'
    };
    return labels[tipo] || tipo;
  }

  // ======= MÉTODO PARA CANCELAR DETALLE PROCESADO =======

  public cancelarDetalleProcesado(detalle: ListarDetalleCompraDto): void {
    Swal.fire({
      title: '¿Cancelar detalle completado?',
      text: `¿Está seguro de cancelar el detalle completado "${detalle.nombre_item}"? Esta acción deshará la operación registrada. Solo el administrador puede realizar esta acción.`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Sí, cancelar y deshacer',
      cancelButtonText: 'No cancelar',
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#6b7280'
    }).then((result) => {
      if (result.isConfirmed) {
        this.loading = true;
        this.dellaCompraService.cancelarDetalleCompra(detalle.id)
          .subscribe({
            next: (response) => {
              Swal.fire({
                title: '¡Cancelado!',
                text: response.mensaje,
                icon: 'success',
                confirmButtonColor: '#3b82f6'
              });
              this.cargarDatosCompletos();
              this.cargarMisTareas();
              this.presupuestoDisponible(); // Actualizar presupuesto disponible
            },
            error: (error) => {
              console.error('Error al cancelar detalle:', error);
              Swal.fire({
                title: 'Error',
                text: error.error?.mensaje ,
                icon: 'error',
                confirmButtonColor: '#ef4444'
              });
            },
            complete: () => {
              this.loading = false;
            }
          });
      }
    });
  }

  // ======= MÉTODOS PARA GESTIÓN DE ORDEN =======

  public cancelarOrden(): void {
    Swal.fire({
      title: '¿Cancelar orden completa?',
      html: `
        <p>Esta acción deshará todos los cambios realizados en la orden, cancelando todos los detalles asociados sin exepcion alguna</p>
        <p><strong>Orden:</strong> ${this.ordenCompra.codigo}</p>
        <p><strong>Esta acción afectará todos los detalles de la orden.</strong></p>
      `,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Sí, cancelar orden',
      cancelButtonText: 'No cancelar',
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#6b7280'
    }).then((result) => {
      if (result.isConfirmed) {
        this.loading = true;
        this.ordenCompraService.cancelarOrdenCompra(this.ordenId).subscribe({
          next: (response) => {
            Swal.fire({
              title: '¡Orden Cancelada!',
              text: response.mensaje,
              icon: 'success',
              confirmButtonColor: '#3b82f6'
            });
            // Recargar datos para reflejar el cambio de estado
            this.cargarDatosOrden();
            this.cargarDatosCompletos();
          },
          error: (error) => {
            console.error('Error al cancelar orden:', error);
            Swal.fire({
              title: 'Error',
              text: error.error?.mensaje || 'No se pudo cancelar la orden',
              icon: 'error',
              confirmButtonColor: '#ef4444'
            });
            this.loading = false;
          },
        });
      }
    });
  }

  public completarOrden(): void {
    Swal.fire({
      title: '¿Completar orden?',
      html: `
        <p>esta accion finaliza el proceso de compra, si un detalle no fue procesado sera cancelado.</p>
        <p><strong>Orden:</strong> ${this.ordenCompra.codigo}</p>
        <p><strong>Verifique que todos los detalles estén procesados correctamente esta accion no es reversible.</strong></p>
      `,
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Sí, completar orden',
      cancelButtonText: 'No completar',
      confirmButtonColor: '#10b981',
      cancelButtonColor: '#6b7280'
    }).then((result) => {
      if (result.isConfirmed) {
        this.loading = true;
        this.ordenCompraService.completarOrdenCompra(this.ordenId).subscribe({
          next: (response) => {
            Swal.fire({
              title: '¡Orden Completada!',
              text: response.mensaje,
              icon: 'success',
              confirmButtonColor: '#3b82f6'
            });
            // Recargar datos para reflejar el cambio de estado
            this.cargarDatosOrden();
            this.cargarDatosCompletos();
          },
          error: (error) => {
            console.error('Error al completar orden:', error);
            Swal.fire({
              title: 'Error',
              text: error.error?.mensaje || 'No se pudo completar la orden',
              icon: 'error',
              confirmButtonColor: '#ef4444'
            });
            this.loading = false;
          },
        });
      }
    });
  }

  imprimirMisDetalles(): void {
    if (!this.misTareasData || this.misTareasData.length === 0) {
      Swal.fire({
        title: 'Sin detalles asignados',
        text: 'No tienes ningún detalle asignado en esta orden de compra para imprimir',
        icon: 'info',
        confirmButtonColor: '#3b82f6'
      });
      return;
    }

    Swal.fire({
      title: 'Generando PDF...',
      text: 'Por favor espere mientras se genera el documento con tus detalles asignados',
      allowOutsideClick: false,
      didOpen: () => {
        Swal.showLoading();
      }
    });

    this.ordenCompraService.obtenerOrdenCompraMePdf(this.ordenId).subscribe({
      next: (ordenCompleta) => {
        try {
          Swal.close();

          const pdf = OrdenCompraModel.generarOrdenCompraPDF(ordenCompleta);
          const filename = `mis-detalles-${ordenCompleta.codigo.toLowerCase()}.pdf`;
          const title = `Mis Detalles - Orden ${ordenCompleta.codigo}`;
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
          title: 'Sin acceso',
          text: error?.error?.message || 'No tienes ningún detalle asignado en esta orden de compra. Solicita que te asignen un detalle para poder acceder',
          icon: 'warning',
          confirmButtonColor: '#f59e0b'
        });
      }
    });
  }

}
