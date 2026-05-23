import { estadoProveedor } from "../../../commom/enums/estados.enum";
import { tipoDocumento, tipoProveedor } from "../../../commom/enums/tipos.enum";

export interface RegistraProvedorDto {
  nombre: string;
  telefono: string;
  docIdentidad: string;
  tipoDoc: tipoDocumento;
  direccion: string;
  correo: string;
  estado: estadoProveedor;
  fechaCreacion: Date;
  description: string;
  tipoProveedor: tipoProveedor;
  especialidad: string;
}
