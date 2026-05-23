export interface ReniecDniDto {
  success: boolean;
  data?: {
    dni: string;
    nombres: string;
    apellido_paterno: string;
    apellido_materno: string;
    codigo_verificacion: string;
  };
  message?: string;
}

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
