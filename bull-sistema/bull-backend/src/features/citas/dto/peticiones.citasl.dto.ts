import { estadoCita } from '@/common/enums/estados.enum';
import {
  IsDateString,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
} from 'class-validator';

export class registrarCitaDto {
  @IsString()
  @IsDateString()
  fechaProgramada: Date;
  @IsString()
  horaProgramada: string;
  @IsEnum(estadoCita, { message: 'Estado inválido' })
  estado: estadoCita;
  @IsInt()
  tipoCita: number;
  @IsInt()
  pacienteId: number;
  @IsOptional()
  @IsInt()
  encargado: number | null;
}
