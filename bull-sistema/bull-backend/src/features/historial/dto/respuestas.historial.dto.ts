import { resumenDetalleHistorial } from '@/features/detalle-historial/dto/respuestas.detalleHistorial.dto';

export class listarHistorialDto {
  id: number;
  codigo: string;
  fechaCreacion: Date;
  detalleHistorial: resumenDetalleHistorial[] | null;
  paciente: { id: number; nombre: string; estado: string };
}
