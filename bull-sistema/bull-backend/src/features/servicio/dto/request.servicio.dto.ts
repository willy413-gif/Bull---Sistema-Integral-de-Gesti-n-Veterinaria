import { estadoServicio } from '@/common/enums/estados.enum';
import { TipoServicio } from '@/common/enums/tipos.enum';
import {
  IsEnum,
  IsPositive,
  Length,
  IsString,
  IsNotEmpty,
  IsNumber,
  IsOptional,
} from 'class-validator';

export class registrarServicoDto {
  @IsString()
  @IsNotEmpty()
  @Length(1, 5)
  @IsOptional()
  codigo: string;

  @IsString()
  @IsNotEmpty()
  @Length(1, 150)
  nombre: string;

  @IsNumber()
  @IsPositive()
  precio: number;

  @IsEnum(estadoServicio, {
    message: 'El estado debe ser uno de los valores válidos',
  })
  estado: estadoServicio;

  @IsEnum(TipoServicio, {
    message: 'El tipo debe ser uno de los valores válidos',
  })
  tipo: TipoServicio;

  @IsString()
  @IsNotEmpty()
  descripcion: string;
}
