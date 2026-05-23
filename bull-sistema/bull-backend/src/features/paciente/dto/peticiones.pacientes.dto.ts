import {
  IsString,
  MaxLength,
  IsDateString,
  IsEnum,
  IsInt,
  IsOptional,
} from 'class-validator';
import { SexoPaciente } from '@/common/enums/tipos.enum';

export class crearPacienteDto {
  @IsOptional()
  @IsString()
  @MaxLength(5)
  codigo?: string;
  @IsString()
  nombre: string;
  @IsDateString()
  fechaNacimiento: string;
  @IsEnum(SexoPaciente, { message: 'El sexo debe ser MACHO o HEMBRA' })
  sexo: SexoPaciente;
  @IsInt()
  razaId: number;
  @IsInt()
  clienteId: number;
}
