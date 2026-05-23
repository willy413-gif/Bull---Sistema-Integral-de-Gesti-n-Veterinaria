export interface crearAlmacenDto {
  direccion: string;
  codigo: string;
}

export interface actualizarAlmacenDto {
  direccion: string;
  codigo?: string;
  estado: string;
  fechaCreacion: Date;
}
