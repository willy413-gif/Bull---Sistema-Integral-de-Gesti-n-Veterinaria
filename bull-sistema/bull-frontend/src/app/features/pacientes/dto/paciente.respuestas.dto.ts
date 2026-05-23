import { SexoPaciente } from "../../../commom/enums/tipos.enum";
import { resumenCitaDto } from "../../citas/dto/citas.respuestas.dto";

export interface listarPacientes {
  id: number;
  codigo: string;
  nombre: string;
  fechaNacimiento: Date;
  fechaRegistro: Date;
  estado: string;
  sexo: SexoPaciente;
  animal: listarRazaDto | null;
  dueno: { id: number; nombre: string } | null;
  historial: { codigo: string } | 'no creado';
}

export interface listarRazaDto {
  id: number;
  nombre: string;
  descripcion: string;
  tipoAnimal: TipoAnimal;
}

export interface TipoAnimal {
  id: number;
  nombre: string;
}

export interface listarHistorialDto {
  detalles: any;
  id: number;
  codigo: string;
  fechaCreacion: Date;
  detalleHistorial: resumenDetalleHistorial[] | null;
  paciente: { id: number; nombre: string; estado: string };
}

export interface resumenDetalleHistorial {
  id: number;
  fecha: Date;
  cita: {
    id: number;
    estado: string;
    tipoCita: {
      id: number;
      nombre: string;
    };
    encargado: {
      dni: string;
      nombre: string;
    } | null;
  };
  receta: string;
}

export interface listarDetalleHistorialDto {
  id: number;
  fecha: Date;
  cita: resumenCitaDto;
  tratamientos: ListarTratamientoDto[] | null;
  diagnostico: diagnosticoDto | null;
  receta?: string; // Campo opcional para la receta
}

export interface ListarTratamientoVigenteDto {
  id: number;
  nombre: string;
  descripcion: string;
  fechaInicio: Date;
  fechaFin: Date;
  idDetalleHistorial: {
    id: number;
    diagnostico: {
      id: number;
      diagnostico: string;
      sintomas: string;
    } | null;
  };
}

export interface ListarTratamientoDto {
  id: number;
  nombre: string;
  estado: string;
  descripcion: string;
  fechaInicio: Date;
  fechaFin: Date;
}

export interface diagnosticoDto {
  id: number;
  sintomas: string;
  diagnostico: string;
}


