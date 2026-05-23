import { estadoProveedor } from '@/common/enums/estados.enum';
import { tipoDocumento, tipoEntidad } from '@/common/enums/tipos.enum';
import { IsEmail, IsEnum, IsString, MaxLength } from 'class-validator';

export class RegistraProvedorDto {
  @IsString()
  nombre: string;
  @IsString()
  telefono: string;
  @IsString()
  @MaxLength(20)
  docIdentidad: string;
  @IsEnum(tipoDocumento, {
    message: 'El tipo de documento debe ser uno de los valores válidos',
  })
  tipoDoc: tipoDocumento;
  @IsString()
  direccion: string;
  @IsEmail()
  correo: string;
  @IsString()
  @MaxLength(255)
  description: string;
  @IsEnum(tipoEntidad, {
    message: 'El estado debe ser uno de los valores válidos',
  })
  tipoProveedor: tipoEntidad;
  @IsEnum(estadoProveedor, {
    message: 'El estado debe ser uno de los valores válidos',
  })
  estado: estadoProveedor;
  @IsString()
  @MaxLength(20)
  especialidad: string;
}
