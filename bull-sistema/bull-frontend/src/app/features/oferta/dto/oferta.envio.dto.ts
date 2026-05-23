import { estadoProducto, estadoServicio } from "../../../commom/enums/estados.enum";
import { tipoPresentacion, tipoProducto, TipoServicio } from "../../../commom/enums/tipos.enum";

export interface RegistrarProductoDto {
  codigo?: string;
  nombre: string;
  estado: estadoProducto;
  tipo: tipoProducto;
  almacen: string;
  stockPresentacion: RegistrarStockDto[];
}

export interface RegistrarStockDto {
  presentacion: tipoPresentacion;
  precioUnitario: number;
  stock: number;
  stockMinimo: number;
}

export interface RegistrarServicoDto {
  codigo?: string;
  nombre: string;
  precio: number;
  estado: estadoServicio;
  tipo: TipoServicio;
  descripcion: string;
}

