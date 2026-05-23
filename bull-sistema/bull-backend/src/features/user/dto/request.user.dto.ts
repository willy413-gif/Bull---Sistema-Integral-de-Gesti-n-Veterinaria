import { StatusUser } from '@/common/enums/estados.enum';
import { Cargo, Sexo } from '@/common/enums/personas.enum';
import { RoleUser } from '@/common/enums/roles.enum';
import {
  IsDate,
  IsEmail,
  IsEnum,
  IsInt,
  IsNumber,
  IsString,
  Min,
  MinLength,
} from 'class-validator';

export class CrearUsuarioDto {
  @IsEmail()
  email: string;
  @IsString()
  apellido: string;
  @IsString()
  @MinLength(6)
  password: string;
  @IsEnum(Sexo, { message: 'El sexo debe ser uno de los valores válidos' })
  sexo: Sexo;
  @IsString()
  telefono: string;
  @IsEnum(Cargo, { message: 'El cargo debe ser uno de los valores válidos' })
  cargo: Cargo;
  @IsDate()
  fechaNacimiento: Date;
  @IsNumber()
  @Min(0)
  salario: number;
}

export class ActualizarUsuarioDto {
  @IsEmail()
  email: string;
  @IsString()
  password: string;
  @IsInt()
  @Min(1)
  empleadoID: number;
  @IsEnum(RoleUser, { message: 'El cargo debe ser uno de los valores válidos' })
  role: RoleUser;
  @IsEnum(StatusUser, {
    message: 'El estado debe ser uno de los valores válidos',
  })
  estado: StatusUser;
}
