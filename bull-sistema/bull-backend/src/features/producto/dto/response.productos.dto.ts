import { listarStock } from '@/features/stok-producto/dto/response.stock.dto';

export interface ListarProductoDto {
  id: number;
  nombre: string;
  codigo?: string;
  fechaCreacion: Date;
  estado: string;
  tipo: string;
  stockPresentacion: listarStock[];
  Almacen: string;
}
