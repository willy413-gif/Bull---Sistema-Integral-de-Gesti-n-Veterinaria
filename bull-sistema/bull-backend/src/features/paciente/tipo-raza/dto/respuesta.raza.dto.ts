import { TipoAnimal } from '../../tipo-paciente/entity/tipoAnimal.entity';

export class listarRazaDto {
  id: number;
  nombre: string;
  descripcion: string;
  tipoAnimal: TipoAnimal;
}
