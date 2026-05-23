import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment';
import { Observable } from 'rxjs';
import { ListarProveedorDto } from '../features/proveedores/dto/proveedor.repuesta.dto';

@Injectable({
  providedIn: 'root'
})
export class ProveedorService {

  constructor(private httpClient:HttpClient) { }

  public listarProveedores():Observable<ListarProveedorDto[]>{
    return this.httpClient.get<ListarProveedorDto[]>(environment.apiUrl + "/proveedor/listar");
  }

  public ActualizarEstadoProveedor(id:number, nuevoEstado:string):Observable<{mensaje:string}>{
    return this.httpClient.put<{mensaje:string}>(environment.apiUrl + `/proveedor/actualizar-estado/${id}/${nuevoEstado}`, {});
  }

  public registrarProveedor(proveedorData:any):Observable<{mensaje:string}>{
    return this.httpClient.post<{mensaje:string}>(environment.apiUrl + "/proveedor/registrar", proveedorData);
  }

  public obtenerProveedorPorId(id: number): Observable<ListarProveedorDto> {
    return this.httpClient.get<ListarProveedorDto>(environment.apiUrl + `/proveedor/buscar/${id}`);
  }

  public actualizarProveedor(id: number, proveedorData: any): Observable<{mensaje: string}> {
    return this.httpClient.put<{mensaje: string}>(environment.apiUrl + `/proveedor/actualizar/${id}`, proveedorData);
  }
}
