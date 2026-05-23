import {
  IsEnum,
  IsInt,
  IsNumber,
  IsPositive,
  Min,
  Max,
  IsOptional,
} from 'class-validator';
import { tipoCompra } from '@/common/enums/tipos.enum';
import { tipoUnidadCompra } from '@/common/enums/tipos.enum';
import { estadoDetalleCompra } from '@/common/enums/estados.enum';

export class AgregarDetalleAOrdenDto {
  @IsInt()
  @IsPositive()
  item_id: number;

  @IsEnum(tipoCompra, {
    message: 'El tipo de item debe ser BIEN o SERVICIO',
  })
  item_tipo: tipoCompra;

  @IsOptional()
  @IsEnum(tipoUnidadCompra, {
    message: 'La unidad debe ser UNIDAD, BLISTER, CAJA, HORA, DIA o MES',
  })
  unidad: tipoUnidadCompra;

  @IsInt({ message: 'La cantidad debe ser un número entero' })
  @Min(1, { message: 'La cantidad debe ser al menos 1' })
  cantidad: number;
}

export class ProcesarDetalleCompraDto {
  @IsNumber(
    { maxDecimalPlaces: 2 },
    { message: 'El costo unitario debe ser un número con máximo 2 decimales' },
  )
  @Min(0.0, { message: 'El costo unitario debe ser al menos 0.00' })
  costo_unidad: number;

  @IsNumber(
    { maxDecimalPlaces: 2 },
    { message: 'El costo total debe ser un número con máximo 2 decimales' },
  )
  @Min(0.0, { message: 'El costo total debe ser al menos 0.00' })
  costo_total: number;

  @IsOptional()
  @IsInt({ message: 'El ID del encargado debe ser un número entero' })
  encargadoId?: number;

  @IsOptional()
  @IsInt({ message: 'El ID del proveedor debe ser un número entero' })
  proveedorId?: number;
}

export class ActualizarDetalleCompraDto {
  @IsOptional()
  @IsEnum(tipoUnidadCompra, {
    message: 'La unidad debe ser UNIDAD, BLISTER, CAJA, HORA, DIA o MES',
  })
  unidad?: tipoUnidadCompra;

  @IsOptional()
  @IsInt({ message: 'La cantidad debe ser un número entero' })
  @Min(1, { message: 'La cantidad debe ser al menos 1' })
  @Max(10000, { message: 'La cantidad no puede exceder 10,000 unidades' })
  cantidad?: number;

  @IsOptional()
  @IsNumber(
    { maxDecimalPlaces: 2 },
    { message: 'El costo unitario debe ser un número con máximo 2 decimales' },
  )
  @IsPositive({ message: 'El costo unitario debe ser mayor a 0' })
  @Min(0.01, { message: 'El costo unitario debe ser al menos 0.01' })
  costo_unidad?: number;

  @IsOptional()
  @IsNumber(
    { maxDecimalPlaces: 2 },
    { message: 'El costo total debe ser un número con máximo 2 decimales' },
  )
  @IsPositive({ message: 'El costo total debe ser mayor a 0' })
  costo_total?: number;

  @IsOptional()
  @IsInt({ message: 'El ID del encargado debe ser un número entero' })
  @IsPositive({ message: 'El ID del encargado debe ser mayor a 0' })
  encargadoId?: number;

  @IsOptional()
  @IsInt({ message: 'El ID del proveedor debe ser un número entero' })
  @IsPositive({ message: 'El ID del proveedor debe ser mayor a 0' })
  proveedorId?: number;

  @IsOptional()
  @IsEnum(estadoDetalleCompra, {
    message: 'El estado debe ser PENDIENTE, CONFIRMADA o CANCELADA',
  })
  estado?: estadoDetalleCompra;
}
