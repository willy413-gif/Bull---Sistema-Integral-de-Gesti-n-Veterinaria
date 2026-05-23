import { IsString, Length } from 'class-validator';
export class RegistrarServicioExternoDto {
  @IsString()
  @Length(3, 100)
  nombre: string;
  @IsString()
  @Length(3, 255)
  descripcion: string;
}
