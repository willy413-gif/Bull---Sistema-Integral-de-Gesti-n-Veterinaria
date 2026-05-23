import { estadoCliente } from '@/common/enums/estados.enum';
import { tipoDocumento, tipoEntidad } from '@/common/enums/tipos.enum';
import {
  IsNotEmpty,
  IsString,
  Length,
  IsEmail,
  IsEnum,
  IsOptional,
  Matches,
} from 'class-validator';

export class RegistrarClienteDto {
  @IsNotEmpty({ message: 'El nombre es obligatorio.' })
  @IsString({ message: 'El nombre debe ser una cadena de texto.' })
  @Length(2, 255, {
    message:
      'El nombre debe tener entre $constraint1 y $constraint2 caracteres.',
  })
  nombre: string;
  @IsOptional() // Puede que no sea obligatorio al registrar
  @IsString({ message: 'El teléfono debe ser una cadena de texto.' })
  @Length(7, 20, {
    message:
      'El teléfono debe tener entre $constraint1 y $constraint2 caracteres.',
  })
  @Matches(/^[0-9+() -]+$/, {
    message: 'El teléfono contiene caracteres inválidos.',
  })
  telefono: string;
  @IsNotEmpty({ message: 'El documento de identidad es obligatorio.' })
  @IsString({
    message: 'El documento de identidad debe ser una cadena de texto.',
  })
  @Length(8, 20, {
    message:
      'El documento de identidad debe tener entre $constraint1 y $constraint2 caracteres.',
  })
  docIdentidad: string;
  @IsEnum(tipoDocumento, { message: 'Tipo de documento inválido.' })
  @IsOptional()
  tipoDoc: tipoDocumento;
  @IsOptional()
  @IsString({ message: 'La dirección debe ser una cadena de texto.' })
  @Length(5, 255, {
    message: 'La dirección debe tener al menos $constraint1 caracteres.',
  })
  direccion: string;
  @IsOptional()
  @IsEmail(
    {},
    { message: 'El correo debe ser una dirección de correo válida.' },
  )
  @Length(5, 255, {
    message: 'El correo debe tener al menos $constraint1 caracteres.',
  })
  correo: string;
  @IsEnum(estadoCliente, { message: 'El estado del cliente es inválido.' })
  estado: estadoCliente;
  @IsEnum(tipoEntidad, { message: 'El tipo de cliente es inválido.' })
  tipoCliente: tipoEntidad;
}
