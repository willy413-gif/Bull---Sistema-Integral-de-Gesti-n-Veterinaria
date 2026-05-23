import { Injectable } from '@angular/core';
import { LoginDto, ResponseLogin } from '../auth/dto/auth.dto';
import { Observable } from 'rxjs/internal/Observable';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { ExceptionResponse } from '../util/dto.exepciones';
import { TokenService } from './token.service';
import { registroUserDTO } from '../features/empleados/dto/empledo.evios.dto';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  constructor(
    private httpClient: HttpClient,
    private tokenService: TokenService
  ) { }

  public login(credentials: LoginDto): Observable<ResponseLogin> {
    return this.httpClient.post<ResponseLogin>(
      environment.apiUrl + "/auth/login",
      credentials,
      { withCredentials: true }  // ← Esto es clave para recibir cookies en CORS
    );
  }

  public logout(): Observable<void> {
    return this.httpClient.post<void>(
      environment.apiUrl + "/auth/logout",
      {},
      { withCredentials: true }  // ← Necesario para enviar cookies al hacer logout
    );
  }

  public refreshToken(): Observable<Partial<ResponseLogin>> {
    return this.httpClient.post<Partial<ResponseLogin>>(
      environment.apiUrl + "/auth/refresh-token",
      {},
      { withCredentials: true }  // ← Esto es clave para enviar cookies en CORS
    );
  }

  public codigoRecuperacion(email: string): Observable<void> {
    return this.httpClient.post<void>(
      environment.apiUrl + "/auth/recuperar-password",
      { email }
    );
  }

  public resetPassword(newPassword: string, code: string): Observable<void> {
    return this.httpClient.post<void>(
      environment.apiUrl + "/auth/reset-password",
      { newPassword, key: code }
    );
  }

  public crearNuevoUser(): Observable<void> {
    return this.httpClient.post<void>(
      environment.apiUrl + "/user/register-datos",
      {}
    );
  }

  public registrarUsuario(codigo: string, password: string): Observable<void> {
    return this.httpClient.post<void>(
      environment.apiUrl + "/auth/register",
      { key: codigo, password: password }
    );
  }

  public registrarDatos(userData: registroUserDTO): Observable<{message: string}> {
    return this.httpClient.post<{message: string}>(
      environment.apiUrl + "/auth/register-datos",
      userData
    );
  }
}
