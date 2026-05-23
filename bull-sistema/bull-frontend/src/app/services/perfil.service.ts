import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment.development';
import { perfilDto } from '../features/perfil/dto/perfil.respuesta.dto';
import { Observable } from 'rxjs/internal/Observable';
import { perfilResumenDto } from '../features/home/dto/user.dto';

@Injectable({
  providedIn: 'root'
})
export class PerfilService {

  constructor(private httpClient:HttpClient) { }

  public getPerfil(): Observable<perfilDto> {
    return this.httpClient.get<perfilDto>(environment.apiUrl + '/employee/buscar/me');
  }

  public getResumenPerfil(): Observable<perfilResumenDto> {
    return this.httpClient.get<perfilResumenDto>(environment.apiUrl + '/employee/resumen/me');
  }

  public actualizarPerfil(data: Partial<perfilDto>): Observable<perfilDto> {
    return this.httpClient.put<perfilDto>(environment.apiUrl + '/employee/actualizar/me', data);
  }

  public cambiarPassword(data: { currentPassword: string, newPassword: string }): Observable<any> {
    return this.httpClient.put(environment.apiUrl + '/auth/cambiar-password', data);
  }
}
