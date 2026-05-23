import { tipoCompra, tipoUnidadCompra } from "../../../commom/enums/tipos.enum";
import { estadoDetalleCompra, estadoOrdenCompra } from '../../../commom/enums/estados.enum';

export interface ListarDetalleCompraDto {
  id: number;
  orden: number;
  item_id: number;
  item_tipo: string;
  nombre_item: string;
  unidad: string;
  cantidad: number;
  costo_unidad: number;
  costo_total: number;
  encargado?: string;
  proveedor?: string;
  estado: string;
}

export interface ListarOrdenCompraDto {
  id: number;
  codigo: string;
  fechaCreacion: Date;
  productos: number;
  servicios: number;
  presupuesto: number;
  costoTotal: number;
  fechaLimite: Date;
  estado: string;
}

export interface ResponseOrdenCompraDto {
  productos: number;
  servicios: number;
}

export interface DetalleCompraPdfDto {
  id: number;
  item_id: number;
  item_tipo: tipoCompra;
  unidad: tipoUnidadCompra;
  cantidad: number;
  costo_unidad: number;
  costo_total: number;
  estado: estadoDetalleCompra;
  nombreItem: string;
  descripcionItem?: string;
  encargadoNombre?: string;
  proveedorNombre?: string;
}

export interface OrdenCompraPdfDto {
  id: number;
  codigo: string;
  fechaCreacion: Date;
  fechaLimite: Date;
  productos: number;
  servicios: number;
  presupuesto: number;
  costoTotal: number;
  estado: estadoOrdenCompra;
  detalles: DetalleCompraPdfDto[];
}
