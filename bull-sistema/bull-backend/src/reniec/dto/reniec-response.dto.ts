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
