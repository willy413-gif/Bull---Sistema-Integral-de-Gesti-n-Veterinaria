import { ListarProductoDto } from '@/features/producto/dto/response.productos.dto';

export interface allAlmacen {
  id: number;
  fechaCreacion: Date;
  codigo: string;
  estado: string;
  direccion: string;
  productos: number;
}

export interface almacenProductosDto {
  id: number;
  fechaCreacion: Date;
  codigo: string;
  estado: string;
  direccion: string;
  productos: ListarProductoDto[];
}
