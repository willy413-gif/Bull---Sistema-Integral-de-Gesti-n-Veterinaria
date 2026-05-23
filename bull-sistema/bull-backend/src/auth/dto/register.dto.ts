import { RoleUser } from '@/common/enums/roles.enum';
import {
  IsEmail,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
} from 'class-validator';

export class RegisterDto {
  @IsEmail()
  email: string;
  @IsNotEmpty()
  @IsEnum(RoleUser, {
    message: 'El rol debe ser uno de los valores válidos',
  })
  role: RoleUser;
  @IsOptional()
  @IsNotEmpty()
  fechaCreacion: Date;
  @IsInt()
  empleado: number;
}
