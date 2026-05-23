import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment';
import { Observable } from 'rxjs';
import { listarUserDTO } from '../features/usuarios/dto/users.respuestas.dto';

@Injectable({
  providedIn: 'root'
})
export class UsuariosService {

  constructor(private httpClient:HttpClient) { }

  public listarUsuarios():Observable<listarUserDTO[]>{
    return this.httpClient.get<listarUserDTO[]>(environment.apiUrl + "/user/listar");
  }

  public registrarUsuario(email:string):Observable<void>{
    return this.httpClient.post<void>(environment.apiUrl + "/user/crear",{email});
  }

  public buscarMiUsuario():Observable<listarUserDTO>{
    return this.httpClient.get<listarUserDTO>(environment.apiUrl + "/user/buscar/me");
  }

  public cambiarMiContraseña(newPassword:string):Observable<void>{
    return this.httpClient.put<void>(environment.apiUrl + "/user/cambiar-contraseña/me",newPassword);
  }

  public cambiarEstado(id:number, estado:string):Observable<void>{
    return this.httpClient.put<void>(environment.apiUrl + `/user/cambiar-estado/${id}/${estado}`,{});
  }

  public eliminarUsuario(id:number):Observable<void>{
    return this.httpClient.delete<void>(environment.apiUrl + `/user/eliminar/id/${id}`);
  }

  public cambiarRol(id:number, rol:string):Observable<{message:string}>{
    return this.httpClient.put<{message:string}>(environment.apiUrl + `/user/cambiar-rol/${id}/${rol}`,{});
  }

}
