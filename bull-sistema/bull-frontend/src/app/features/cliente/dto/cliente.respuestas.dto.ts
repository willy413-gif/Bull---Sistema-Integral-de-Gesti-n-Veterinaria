import { estadoCliente } from "../../../commom/enums/estados.enum";
import { tipoDocumento, tipoEntidad } from "../../../commom/enums/tipos.enum";

export interface ClienteListDto {
  id: number;
  nombre: string;
  telefono: string;
  docIdentidad: string;
  tipoDoc: tipoDocumento;
  correo: string;
  direccion: string;
  estado: estadoCliente;
  fechaRegistro: Date;
  tipoCliente: tipoEntidad;
}
