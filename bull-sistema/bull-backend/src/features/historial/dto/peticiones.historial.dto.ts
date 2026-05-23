import { IsInt, IsString, MaxLength } from 'class-validator';

export class crearAlmacen {
  @IsString()
  @MaxLength(5)
  codigo: string;
  @IsInt()
  pacienteId: number;
}
