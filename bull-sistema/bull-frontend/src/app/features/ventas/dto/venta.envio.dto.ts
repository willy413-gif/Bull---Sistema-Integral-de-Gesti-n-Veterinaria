import { tipoComprobante, tipoUnidadCompra, tipoVenta } from "../../../commom/enums/tipos.enum";

export interface RegistrarVentaDto {
  serie: string;
  numero: number;
  tipoComprobante: tipoComprobante;
  cliente: string;
  detalles: agregarDettalleVentaDto[];
}

export interface agregarDettalleVentaDto {
  item_id: number;
  item_tipo: tipoVenta;
  cantidad: number;
  unidad: tipoUnidadCompra;
  precio_unidad: number;
  descuento_porcentaje: number;
  descuento_monto: number;
  subtotal_linea: number;
  igv_linea: number;
}


export interface RegistrarVentaRapidaDto {
  serie: string;
  numero: number;
  tipoComprobante: tipoComprobante;
  detalles: agregarDettalleVentaDto[];
}

