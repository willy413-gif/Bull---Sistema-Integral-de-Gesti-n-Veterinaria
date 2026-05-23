import { estadoOrdenCompra } from "../../../commom/enums/estados.enum";
import { tipoCompra, tipoUnidadCompra } from "../../../commom/enums/tipos.enum";


export interface CrearOrdenCompraDto {
  codigo: string;
  fechaLimite: string;
  presupuesto: number;
  detalle: AgregarDetalleAOrdenDto[];
}

export interface ActualizarCompraDto {
  fechaLimite: string;
  presupuesto: number;
}


export interface AgregarDetalleAOrdenDto {
  item_id: number;
  item_tipo: tipoCompra;
  unidad: tipoUnidadCompra;
  cantidad: number;
}

export interface ProcesarDetalleCompraDto {
  costo_unidad: number;
  costo_total: number;
  proveedorId: number;
}

export interface ActualizarDetalleCompraDto {
  unidad?: tipoUnidadCompra;
  cantidad?: number;
  costo_unidad?: number;
  costo_total?: number;
  encargadoId?: number;
  proveedorId?: number;
  estado?: estadoOrdenCompra;
}
