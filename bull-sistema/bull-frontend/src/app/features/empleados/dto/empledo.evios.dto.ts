import { estadoEmpleado } from "../../../commom/enums/estados.enum";
import { Cargo, Sexo } from "../../../commom/enums/personas.enum";
import { RoleUser } from "../../../commom/enums/roles.enum";

export interface CrearEmpleadoDto {
  nombre: string;
  apellido: string;
  telefono: string;
  dni: string;
  sexo: Sexo;
  cargo: Cargo;
  fechaNacimiento: string;
  salario: number;
  estado: estadoEmpleado;
}


export interface registroUserDTO {
  email: string;
  role: RoleUser;
  fechaCreacion: Date;
  empleado: number;
}
