import { estadoEmpleado } from '@/common/enums/estados.enum';
import { Cargo, Sexo } from '@/common/enums/personas.enum';
import {
  IsDate,
  IsEnum,
  IsNumber,
  IsString,
  Length,
  Min,
} from 'class-validator';
import { Transform } from 'class-transformer';

export class RegistraEmpleadoDto {
  @IsString()
  nombre: string;
  @IsString()
  apellido: string;
  @IsString()
  telefono: string;
  @IsString()
  @Length(8)
  dni: string;
  @IsEnum(Sexo, { message: 'El sexo debe ser uno de los valores válidos' })
  sexo: Sexo;
  @IsEnum(Cargo, { message: 'El cargo debe ser uno de los valores válidos' })
  cargo: Cargo;
  @Transform(({ value }) =>
    value instanceof Date ? value : new Date(value as string),
  )
  @IsDate({ message: 'La fecha de nacimiento debe ser una fecha válida' })
  fechaNacimiento: Date;
  @IsNumber()
  @Min(0)
  salario: number;
  @IsEnum(estadoEmpleado, {
    message: 'El estado debe ser uno de los valores válidos',
  })
  estado: estadoEmpleado;
}

export class ActualizaPerfilDto {
  @IsString()
  nombre: string;
  @IsString()
  apellido: string;
  @IsString()
  @Length(8)
  dni: string;
  @IsEnum(Sexo, { message: 'El sexo debe ser uno de los valores válidos' })
  sexo: Sexo;
  @IsString()
  telefono: string;
  @Transform(({ value }) =>
    value instanceof Date ? value : new Date(value as string),
  )
  @IsDate()
  fechaNacimiento: Date;
}
