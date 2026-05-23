export interface ListarProveedorDto {
  id: number;
  nombre: string;
  telefono: string;
  docIdentidad: string;
  tipoDoc: string;
  direccion: string;
  correo: string;
  estado: string;
  fechaCreacion: Date;
  description: string;
  tipoProveedor: string;
  especialidad: string;
  totalVentas: number;
}
