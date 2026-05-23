export class RegisterResponseDto {
  user: {
    id: number;
    email: string;
    role: string;
  };
  access_token: string;
  refresh_token: string;
}

export class LogoutResponseDto {
  revoked: boolean;
}
