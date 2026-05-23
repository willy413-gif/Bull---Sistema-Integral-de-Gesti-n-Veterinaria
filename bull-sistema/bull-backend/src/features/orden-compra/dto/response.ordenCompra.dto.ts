import {
  estadoDetalleCompra,
  estadoOrdenCompra,
} from '@/common/enums/estados.enum';
import { tipoCompra, tipoUnidadCompra } from '@/common/enums/tipos.enum';

export class ListarOrdenCompraDto {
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
