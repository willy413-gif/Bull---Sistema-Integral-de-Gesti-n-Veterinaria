import { estadoCita } from "../../../commom/enums/estados.enum";

export interface registrarCitaDto {
  fechaProgramada: Date;
  horaProgramada: string;
  estado: estadoCita;
  pacienteId: number;
  tipoCita: number;
  encargado: number | null;
}
