import { IsFutureDate } from '@/common/decorators/validacion.decorator';
import { AgregarDetalleAOrdenDto } from '@/features/detalle-compra/dto/peticones.detalleCompra.dto';
import { IsNumber, IsString, IsDate, IsNotEmpty } from 'class-validator';
import { Transform } from 'class-transformer';

export class CrearOrdenCompraDto {
  @IsString({ message: 'El código debe ser una cadena de texto' })
  @IsNotEmpty({ message: 'El código es requerido' })
  codigo: string;

  @Transform(({ value }) => {
    if (typeof value === 'string') {
      return new Date(value);
    }
    return value as Date;
  })
  @IsDate({ message: 'La fecha límite debe ser una fecha válida' })
  @IsFutureDate({ message: 'La fecha límite debe ser mayor a la fecha actual' })
  fechaLimite: Date;
  @IsNumber(
    { maxDecimalPlaces: 2 },
    { message: 'El presupuesto debe ser un número con máximo 2 decimales' },
  )
  presupuesto: number;
  @IsNotEmpty({
    message: 'Al menos un producto/servicio en la orden es requerido',
  })
  detalle: AgregarDetalleAOrdenDto[];
}

export class ActualizarCompraDto {
  @Transform(({ value }) => {
    if (typeof value === 'string') {
      return new Date(value);
    }
    return value as Date;
  })
  @IsDate({ message: 'La fecha límite debe ser una fecha válida' })
  fechaLimite: Date;
  @IsNumber(
    { maxDecimalPlaces: 2 },
    { message: 'El presupuesto debe ser un número con máximo 2 decimales' },
  )
  presupuesto: number;
}
