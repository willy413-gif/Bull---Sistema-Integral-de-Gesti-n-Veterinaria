import { estadoCliente } from '@/common/enums/estados.enum';
import { tipoDocumento, tipoEntidad } from '@/common/enums/tipos.enum';

export interface ClienteListDto {
  id: number;
  nombre: string;
  telefono: string;
  docIdentidad: string;
  tipoDoc: tipoDocumento;
  correo: string;
  direccion: string;
  fechaRegistro: Date;
  estado: estadoCliente;
  tipoCliente: tipoEntidad;
}
