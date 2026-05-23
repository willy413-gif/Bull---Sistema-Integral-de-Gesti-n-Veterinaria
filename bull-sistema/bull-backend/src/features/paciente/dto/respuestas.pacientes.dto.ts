import { listarRazaDto } from '../tipo-raza/dto/respuesta.raza.dto';
import { SexoPaciente } from '@/common/enums/tipos.enum';

export interface listarPacientes {
  id: number;
  codigo: string;
  nombre: string;
  fechaNacimiento: Date;
  fechaRegistro: Date;
  estado: string;
  sexo: SexoPaciente;
  animal: listarRazaDto | null;
  dueno: { id: number; nombre: string } | null;
  historial: { codigo: string } | 'no creado';
}
