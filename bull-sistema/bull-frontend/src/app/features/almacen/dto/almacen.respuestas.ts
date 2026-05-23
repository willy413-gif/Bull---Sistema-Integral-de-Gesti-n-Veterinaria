import { ListarProductoDto } from "../../oferta/dto/oferta.repuesta.dto";

export interface allAlmacen {
  id: number;
  fechaCreacion: Date;
  codigo: string;
  estado: string;
  direccion: string;
  productos: number;
}

export interface DetalleAlamacen {
  id: number;
  fechaCreacion: Date;
  codigo: string;
  estado: string;
  direccion: string;
  productos: ListarProductoDto[];
}
