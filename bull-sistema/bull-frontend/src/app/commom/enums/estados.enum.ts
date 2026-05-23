export enum estadoAlmacen {
  LLENO = 'lleno',
  PARCIAL = 'parcial',
  VACIO = 'vacio',
}

export enum estadoDetalleCompra {
  NO_ASIGNADA = 'np_asignada',
  ASIGNADA = 'asignada',
  COMPLETADA = 'completada',
  CANCELADA = 'cancelada',
}

export enum estadoOrdenCompra {
  PENDIENTE = 'pendiente',
  COMPLETADA = 'completada',
  CANCELADA = 'cancelada',
}

export enum estadoProducto {
  DISPONIBLE = 'disponible',
  DESCONTINUADO = 'descontinuado',
}

export enum estadoProveedor {
  PRUEBA = 'prueba',
  RECOMENDADO = 'recomendado',
  NO_RECOMENDADO = 'no_recomendado',
  INACTIVO = 'inactivo',
}

export enum StatusUser {
  ACTIVE = 'active',
  DESHABILITADO = 'deshabilitado',
}

export enum estadoEmpleado {
  ACTIVO = 'activo',
  VACACIONES = 'vacaciones',
  CESADO = 'cesado',
}

export enum estadoServicio {
  ACTIVO = 'Activo',
  INACTIVO = 'Inactivo',
}

export enum estadoVenta {
  PENDIENTE = 'pendiente',
  ATENDIDA = 'atendida',
  CANCELADA = 'cancelada',
}

export enum estadoComprobante {
  NO_EMITIDO = 'No Emitido',
  EMITIDO_PENDIENTE_ENVIO = 'Emitido - Pendiente Envio',
  ENVIADO = 'Enviado - Esperando Rpta',
  ACEPTADO = 'Aceptado',
  RECHAZADO = 'Rechazado',
  ANULACION_SOLICITADA = 'Anulación Solicitada',
}

export enum estadoDetalleVenta {
  PENDIENTE = 'pendiente',
  ATENDIDA = 'atendida',
  CANCELADA = 'cancelada',
}

export enum estadoCliente {
  HABILITADO = 'habilitado',
  BANEADO = 'baneado',
}

export enum estadoPaciente {
  ACTIVO = 'activo',
  BAJA = 'baja',
}


export enum estadoCita {
  PROGRAMADA = 'programada',
  ATENDIDA = 'atendida',
  CANCELADA = 'cancelada',
}

export enum estadoTratamiento {
  EN_PROGRESO = 'en_progreso',
  COMPLETADO = 'completado',
  CANCELADO = 'cancelado',
}

