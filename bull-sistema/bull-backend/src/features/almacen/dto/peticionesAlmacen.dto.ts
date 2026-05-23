/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-return */
import { IsOptional, IsString, Length } from 'class-validator';

export class crearAlmacen {
  @IsString()
  @Length(3)
  direccion: string;
  @IsString()
  @Length(3)
  @IsOptional()
  codigo?: string;
}
