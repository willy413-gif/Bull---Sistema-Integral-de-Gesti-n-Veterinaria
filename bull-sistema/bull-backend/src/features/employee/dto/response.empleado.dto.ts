export interface ListarEmpleadoDto {
  id: number;
  nombre: string;
  apellido: string;
  dni: string;
  sexo: string;
  telefono: string;
  cargo: string;
  fechaNacimiento: Date;
  salario: number;
  user: string | null;
  estado: string;
}

export interface ResumenEmpleadoDto {
  nombre: string;
  apellido: string;
  cargo: string;
}

export interface DashboardRecepcionistaDto {
  empleado: {
    id: number;
    nombre: string;
    apellido: string;
    cargo: string;
  };
  comprasAsignadas: CompraAsignadaDto[];
  citasProgramadas: CitaProgramadaDto[];
  totales: {
    numeroVentas: number;
    numeroCompras: number;
    ventas: number;
    compras: number;
  };
}

export interface CompraAsignadaDto {
  id: number;
  total: string;
  estado: string;
  orden: {
    id: number;
    fechaLimite: string;
    fechaCreacion: string;
  };
}

export interface CitaProgramadaDto {
  id: number;
  fechaProgramada: string;
  horaProgramada: string;
  estado: string;
}

// DTOs para Dashboard Veterinario
export interface DashboardVeterinarioDto {
  empleado: EmpleadoBasicoDto;
  citasAtendidas: CitaAtendidaVeterinarioDto[];
  tratamientosActivos: TratamientoActivoDto[];
  totales: TotalesVeterinarioDto;
}

export interface EmpleadoBasicoDto {
  id: number;
  nombre: string;
  apellido: string;
  cargo: string;
}

export interface CitaAtendidaVeterinarioDto {
  id: number;
  fechaProgramada: Date;
  horaProgramada: string;
  detalleHistorial: any;
  estado: string;
  servicio: string;
  paciente: PacienteBasicoDto;
}

export interface TratamientoActivoDto {
  id: number;
  nombre: string;
  detalleHistorial: any;
  fechaInicio: Date;
  fechaFin: Date | null;
  paciente: PacienteBasicoDto;
}

export interface PacienteBasicoDto {
  id: number | null;
  nombre: string;
  codigo: string;
}

export interface TotalesVeterinarioDto {
  citasProgramadas: number;
  citasAtendidas: number;
  tratamientosActivos: number;
  totalCitas: number;
}

// DTOs para Dashboard Admin
export interface DashboardAdminDto {
  admin: EmpleadoBasicoDto;
  financiero: FinancieroDto;
  operaciones: OperacionesDto;
  inventario: InventarioDto;
  recursosHumanos: RecursosHumanosDto;
}

export interface FinancieroDto {
  ingresos: {
    total: number;
    numeroVentas: number;
    ventasCanceladas: number;
    promedioVenta: number;
  };
  egresos: {
    total: number;
    numeroCompras: number;
    comprasPendientes: number;
    promedioCompra: number;
  };
  rentabilidad: {
    gananciaBruta: number;
    margenGanancia: number;
  };
}

export interface OperacionesDto {
  citas: {
    programadas: number;
    atendidas: number;
    canceladas: number;
    total: number;
    tasaAtencion: number;
  };
  compras: {
    noAsignadas: number;
    asignadas: number;
    completadas: number;
    total: number;
    alertasVencimiento: CompraAlertaDto[];
  };
}

export interface CompraAlertaDto {
  id: number;
  ordenId: number;
  fechaLimite: Date;
  diasRestantes: number;
  proveedor?: string;
  costoTotal: number;
}

export interface InventarioDto {
  resumen: {
    totalProductosStockBajo: number;
    totalProductosCriticos: number;
  };
  porPresentacion: {
    unidades: StockPresentacionDto;
    cajas: StockPresentacionDto;
    blisters: StockPresentacionDto;
  };
}

export interface StockPresentacionDto {
  cantidad: number;
  criticos: number;
  productos: ProductoStockDto[];
}

export interface ProductoStockDto {
  id: number;
  productoId: number;
  nombre: string;
  presentacion: string;
  stock: number;
  stockMinimo: number;
  diferencia: number;
  criticidad: string;
}

export interface RecursosHumanosDto {
  empleados: {
    activos: number;
    inactivos: number;
    total: number;
  };
}
