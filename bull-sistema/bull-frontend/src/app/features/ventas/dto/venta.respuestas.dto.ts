import { estadoComprobante, estadoVenta } from "../../../commom/enums/estados.enum";
import { tipoComprobante, tipoUnidadCompra, tipoVenta } from "../../../commom/enums/tipos.enum";

export interface VentaListDto {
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

export interface ventaPdf{
  id: number;
  fechaRegistro: Date;
  serie: string;
  numero: number;
  clienteNombre: string;
  clienteDocumento?: string;
  clienteTelefono?: string;
  clienteEmail?: string;
  clienteDireccion?: string;
  tipoComprobante: tipoComprobante;
  descuentoTotal: number;
  igvTotal: number;
  precioTotal: number;
  Detalles: DetalleVentaListDto[];
}

export interface DetalleVentaListDto {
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



