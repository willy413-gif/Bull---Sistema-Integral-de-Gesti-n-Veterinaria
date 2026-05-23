import { tipoComprobante } from '@/common/enums/tipos.enum';
import { agregarDettalleVentaDto } from '@/features/detalle-venta/dto/peticones.detalleVenta.dto';
import {
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsPositive,
  IsString,
  Length,
} from 'class-validator';

export class RegistrarVentaDto {
  @IsString()
  @Length(1, 5)
  serie: string;
  @IsPositive()
  @IsInt()
  numero: number;
  @IsEnum(tipoComprobante, {
    message: 'El tipo de comprobante debe ser BOLETA o FACTURA',
  })
  tipoComprobante: tipoComprobante;
  @IsString()
  cliente: string;
  @IsNotEmpty({
    message: 'Al menos un producto/servicio en la venta es requerido',
  })
  detalles: agregarDettalleVentaDto[];
}

export class RegistrarVentaRapidaDto {
  @IsString()
  @Length(1, 5)
  serie: string;
  @IsPositive()
  @IsInt()
  numero: number;
  @IsEnum(tipoComprobante, {
    message: 'El tipo de comprobante debe ser BOLETA o FACTURA',
  })
  tipoComprobante: tipoComprobante;
  @IsNotEmpty({
    message: 'Al menos un producto/servicio en la venta es requerido',
  })
  detalles: agregarDettalleVentaDto[];
}
