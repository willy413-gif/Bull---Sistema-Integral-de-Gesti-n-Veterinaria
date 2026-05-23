export interface RucResponseDto {
  success: boolean;
  data?: {
    tipoDocumento: string;
    numeroDocumento: string;
    nombre: string;
    estado: string;
    condicion: string;
    direccion: string;
    departamento?: string;
    provincia?: string;
    distrito?: string;
  };
  message?: string;
}
