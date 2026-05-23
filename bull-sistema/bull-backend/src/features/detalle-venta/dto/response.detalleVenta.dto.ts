import { estadoVenta } from '@/common/enums/estados.enum';
import { tipoUnidadCompra, tipoVenta } from '@/common/enums/tipos.enum';

export class DetalleVentaListDto {
  id: number;
  ventaId: number;
  item_id: number;
  item_tipo: tipoVenta;
  unidad: tipoUnidadCompra;
  cantidad: number;
  precio_unidad: number;
  descuento_monto: number;
  subtotal_linea: number;
  igv_linea: number;
  estado: estadoVenta;
  nombreItem: string;
}
