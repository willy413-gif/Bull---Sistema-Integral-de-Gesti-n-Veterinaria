import { estadoProducto } from '@/common/enums/estados.enum';
import { tipoProducto } from '@/common/enums/tipos.enum';
import { RegistrarStockDto } from '@/features/stok-producto/dto/request.stock.dto';
import {
  ArrayMinSize,
  IsArray,
  IsEnum,
  IsOptional,
  IsString,
  Length,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
export class RegistrarProductoDto {
  @IsString()
  @Length(4)
  @IsOptional()
  codigo: string;
  @IsString()
  @Length(2, 100)
  nombre: string;
  @IsEnum(estadoProducto, {
    message: 'El estado debe ser uno de los valores válidos',
  })
  estado: estadoProducto;
  @IsEnum(tipoProducto, {
    message: 'El tipo debe ser uno de los valores válidos',
  })
  tipo: tipoProducto;
  @IsString()
  @Length(3)
  almacen: string;
  @IsArray()
  @ArrayMinSize(1, {
    message: 'Debe seleccionar al menos un tipo de presentación',
  })
  @ValidateNested({ each: true })
  @Type(() => RegistrarStockDto)
  stockPresentacion: RegistrarStockDto[];
}
