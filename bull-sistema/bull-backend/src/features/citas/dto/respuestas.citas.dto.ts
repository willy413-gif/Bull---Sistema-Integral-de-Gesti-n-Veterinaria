export interface ListarCitaDto {
  id: number;
  fechaProgramada: Date;
  horaProgramada: string;
  tipoCita: {
    nombre: string;
    precio: number;
    tipo: string;
  };
  estado: string;
  encargado: { dni: string; nombre: string } | null;
  Paciente: {
    nombre: string;
    raza: string;
    cliente: { nombre: string; telefono: string };
  };
  detalleHistorial: { id: number; Historial: string };
}

export interface resumenCitaDto {
  id: number;
  tipoCita: { id: number; nombre: string; tipo: string };
  encargado: { dni: string; nombre: string } | null;
  estado: string;
}

export interface detalleCitaDto {
  id: number;
  fechaProgramada: Date;
  horaProgramada: string;
  paciente: {
    nombre: string;
    raza: string;
    cliente: { nombre: string; telefono: string };
  };
  estado: string;
}

export interface CitaPdfDto {
  id: number;
  fechaProgramada: Date;
  horaProgramada: string;
  estado: string;
  tipoCita: {
    nombre: string;
    precio: number;
    tipo: string;
  };
  encargado: {
    dni: string;
    nombre: string;
    apellido: string;
  } | null;
  paciente: {
    nombre: string;
    raza: string;
    cliente: {
      nombre: string;
      telefono: string;
      email?: string;
    };
  };
  detalleHistorial: {
    id: number;
    fecha: Date;
    receta: string;
  };
  diagnostico?: {
    id: number;
    sintomas: string;
    diagnostico: string;
  } | null;
  tratamientos?:
    | {
        id: number;
        nombre: string;
        descripcion: string;
        fechaInicio: Date;
        fechaFin: Date | null;
        estado: string;
      }[]
    | null;
}
