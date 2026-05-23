import { estadoComprobante, estadoVenta } from '@/common/enums/estados.enum';
import { tipoComprobante } from '@/common/enums/tipos.enum';
import { DetalleVentaListDto } from '@/features/detalle-venta/dto/response.detalleVenta.dto';

export class VentaListDto {
  id: number;
  fechaRegistro: Date;
  serie: string;
  numero: number;
  tipoComprobante: tipoComprobante;
  facturacion: estadoComprobante;
  productos: number;
  servicios: number;
  precioTotal: number;
  estado: estadoVenta;
  clienteNombre: string;
  encargadoNombre: string;
}

export interface ventaPdf {
  id: number;
  fechaRegistro: Date;
  serie: string;
  numero: number;
  tipoComprobante: tipoComprobante;
  clienteNombre: string;
  clienteDocumento?: string;
  clienteTelefono?: string;
  clienteEmail?: string;
  clienteDireccion?: string;
  descuentoTotal: number;
  igvTotal: number;
  precioTotal: number;
  Detalles: DetalleVentaListDto[];
}
