import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { ClienteListDto } from '../features/cliente/dto/cliente.respuestas.dto';
import { RegistrarClienteDto } from '../features/cliente/dto/cliente.envios.dto';

@Injectable({
  providedIn: 'root'
})
export class ClienteService {

  constructor(private httpClient: HttpClient) { }

  public listarClientes():Observable<ClienteListDto[]>{
    return this.httpClient.get<ClienteListDto[]>(environment.apiUrl + "/cliente/listar");
  }

  public obtenerClientePorId(id: number): Observable<ClienteListDto> {
    return this.httpClient.get<ClienteListDto>(environment.apiUrl + `/cliente/buscar/${id}`);
  }

  public obtenerClientePorDoc(docIdentidad: string, tipoDoc: string): Observable<{nombre: string}> {
    return this.httpClient.get<{nombre: string}>(environment.apiUrl + `/cliente/buscar-doc/${docIdentidad}/${tipoDoc}`);
  }

  public registrarCliente(clienteData:RegistrarClienteDto):Observable<{mensaje:string}>{
    return this.httpClient.post<{mensaje:string}>(environment.apiUrl + "/cliente/registrar", clienteData);
  }

  public actualizarCliente(id: number, clienteData: Partial<RegistrarClienteDto>): Observable<{mensaje: string}> {
    return this.httpClient.put<{mensaje: string}>(environment.apiUrl + `/cliente/actualizar/${id}`, clienteData);
  }

  public actualizarEstadoCliente(id:number, nuevoEstado:string):Observable<{mensaje:string}>{
    return this.httpClient.put<{mensaje:string}>(environment.apiUrl + `/cliente/actualizar-estado/${id}/${nuevoEstado}`, {});
  }
}
