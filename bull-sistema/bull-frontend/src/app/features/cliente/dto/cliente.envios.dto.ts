import { estadoCliente } from "../../../commom/enums/estados.enum";
import { tipoDocumento, tipoEntidad } from "../../../commom/enums/tipos.enum";

export interface RegistrarClienteDto {
  nombre: string;
  telefono: string;
  docIdentidad: string;
  tipoDoc: tipoDocumento;
  direccion: string;
  estado: estadoCliente;
  correo: string;
  tipoCliente: tipoEntidad;
}


