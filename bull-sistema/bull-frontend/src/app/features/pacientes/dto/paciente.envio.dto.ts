import { SexoPaciente } from "../../../commom/enums/tipos.enum";

export interface crearRazaDto {
  nombre: string;
  descripcion: string;
  animal: number;
}

export interface crearPacienteDto {
  codigo?: string;
  nombre: string;
  fechaNacimiento: string;
  sexo: SexoPaciente;
  razaId: number;
  clienteId: number;
}

export interface crearHistorialDto {
  codigo: string;
  pacienteId: number;
}

export interface CrearTratamientoDto {
  nombre: string;
  descripcion: string;
  fechaInicio: Date;
  fechaFin: Date;
  idDetalleHistorial: number;
}

export interface agregarDetalleVentaDto {
  diagnostico: string;
  sintomas: string;
}





