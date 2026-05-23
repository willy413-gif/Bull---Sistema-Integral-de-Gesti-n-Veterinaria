import { IsDateString, IsInt, IsString } from 'class-validator';

export class CrearTratamientoDto {
  @IsString()
  nombre: string;
  @IsString()
  descripcion: string;
  @IsDateString()
  fechaInicio: Date;
  @IsDateString()
  fechaFin: Date;
  @IsInt()
  idDetalleHistorial: number;
}
