import { IsString } from 'class-validator';

export class agregarDettalleVentaDto {
  @IsString()
  diagnostico: string;
  @IsString()
  sintomas: string;
}
