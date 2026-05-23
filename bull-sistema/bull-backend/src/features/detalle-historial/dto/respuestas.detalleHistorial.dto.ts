import { resumenCitaDto } from '@/features/citas/dto/respuestas.citas.dto';
import { diagnosticoDto } from '@/features/diagnostico/dto/response.diagnostico.dto';
import { ListarTratamientoDto } from '@/features/tratamientos/dto/respuestas.tratamiento.dto';

export class listarDetalleHistorialDto {
  id: number;
  fecha: Date;
  cita: resumenCitaDto;
  tratamientos: ListarTratamientoDto[] | null;
  diagnostico: diagnosticoDto | null;
  receta?: string; // Agregar campo receta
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
