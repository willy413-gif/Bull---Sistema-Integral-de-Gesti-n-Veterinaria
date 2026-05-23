export class ListarTratamientoVigenteDto {
  id: number;
  nombre: string;
  descripcion: string;
  fechaInicio: Date;
  fechaFin: Date;
  idDetalleHistorial: {
    id: number;
    diagnostico: {
      id: number;
      diagnostico: string;
      sintomas: string;
    } | null;
  };
}

export class ListarTratamientoDto {
  id: number;
  nombre: string;
  descripcion: string;
  estado: string;
  fechaInicio: Date;
  fechaFin: Date;
}
