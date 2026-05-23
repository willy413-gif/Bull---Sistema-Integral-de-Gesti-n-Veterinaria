import { tipoPresentacion } from '@/common/enums/tipos.enum';
import { IsEnum, IsInt, IsNumber, IsPositive } from 'class-validator';
export class RegistrarStockDto {
  @IsEnum(tipoPresentacion, {
    each: true,
    message: 'Cada presentación debe ser uno de los valores válidos',
  })
  presentacion: tipoPresentacion;
  @IsPositive()
  @IsNumber()
  precioUnitario: number;
  @IsPositive()
  @IsInt()
  stock: number;
  @IsPositive()
  @IsInt()
  stockMinimo: number;
}
