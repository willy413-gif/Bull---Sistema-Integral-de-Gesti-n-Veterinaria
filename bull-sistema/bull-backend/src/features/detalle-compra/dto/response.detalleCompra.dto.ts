export class ListarDetalleCompraDto {
  id: number;
  orden: number;
  item_id: number;
  item_tipo: string;
  nombre_item: string;
  unidad: string;
  cantidad: number;
  costo_unidad: number;
  costo_total: number;
  encargado?: string | null;
  proveedor?: string | null;
  estado: string;
}
export interface ResponseOrdenCompraDto {
  productos: number;
  servicios: number;
}
