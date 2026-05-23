import { estadoServicio } from "../../../commom/enums/estados.enum";
import { tipoPresentacion, TipoServicio } from "../../../commom/enums/tipos.enum";

export interface ListarProductoDto {
  id: number;
  nombre: string;
  codigo: string;
  fechaCreacion: Date;
  estado: string;
  tipo: string;
  stockPresentacion: ListarStockDto[];
  Almacen: string;
}

export interface ListarStockDto {
  id: number;
  presentacion: tipoPresentacion;
  precioUnitario: number;
  stock: number;
  stockMinimo: number;
}


export interface ListarServicoDto {
  id: number;
  codigo: string;
  nombre: string;
  precio: number;
  estado: estadoServicio;
  tipo: TipoServicio;
  descripcion: string;
  fechaCreacion: Date;
}

