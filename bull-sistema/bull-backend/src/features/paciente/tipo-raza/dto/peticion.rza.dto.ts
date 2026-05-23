import { IsInt, IsString } from 'class-validator';
export class crearRazaDto {
  @IsString()
  nombre: string;
  @IsString()
  descripcion: string;
  @IsInt()
  animal: number;
}
