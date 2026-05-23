import { estadoServicio } from '@/common/enums/estados.enum';
import { TipoServicio } from '@/common/enums/tipos.enum';

export class listarServicoDto {
  id: number;
  codigo: string;
  nombre: string;
  precio: number;
  estado: estadoServicio;
  tipo: TipoServicio;
  descripcion: string;
  fechaCreacion: Date;
}
