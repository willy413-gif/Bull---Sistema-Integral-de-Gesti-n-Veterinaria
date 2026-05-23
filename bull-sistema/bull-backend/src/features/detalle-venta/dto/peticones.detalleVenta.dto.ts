import { tipoVenta, tipoUnidadCompra } from '@/common/enums/tipos.enum';
import { IsEnum, IsInt, IsNumber, IsPositive } from 'class-validator';

export class agregarDettalleVentaDto {
  @IsInt()
  item_id: number;
  @IsEnum(tipoVenta, {
    message: `El tipo de venta debe ser uno de los siguientes valores: ${Object.values(tipoVenta).join(', ')}`,
  })
  item_tipo: tipoVenta;
  @IsNumber()
  @IsPositive()
  cantidad: number;
  @IsEnum(tipoUnidadCompra, {
    message: `La unidad debe ser uno de los siguientes valores: ${Object.values(tipoUnidadCompra).join(', ')}`,
  })
  unidad: tipoUnidadCompra;
  @IsNumber()
  @IsPositive()
  precio_unidad: number;
  @IsNumber()
  @IsPositive()
  descuento_porcentaje: number;
  @IsNumber()
  @IsPositive()
  descuento_monto: number;
  @IsNumber()
  @IsPositive()
  subtotal_linea: number;
  @IsNumber()
  @IsPositive()
  igv_linea: number;
}
