export interface LoginDto {
  email: string;
  password: string;
  captchaToken?: string; // Opcional para no romper funcionalidad existente
}
export interface ResponseLogin{
    user: {
    id: number;
    email: string;
    role: string;
  };
  access_token: string;
}




