import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment';
import { Observable } from 'rxjs';
import { ListarServicoDto } from '../features/oferta/dto/oferta.repuesta.dto';
import { RegistrarServicoDto } from '../features/oferta/dto/oferta.envio.dto';

@Injectable({
  providedIn: 'root'
})
export class ServiciosService {

  constructor(private httpClient:HttpClient) { }

  public listarServicios():Observable<ListarServicoDto[]>{
    return this.httpClient.get<ListarServicoDto[]>(environment.apiUrl + "/servicio/listar");
  }

  public obtenerServicioPorId(id: number): Observable<ListarServicoDto> {
    return this.httpClient.get<ListarServicoDto>(environment.apiUrl + `/servicio/buscar/${id}`);
  }

  public registrarServicio(servicioData:RegistrarServicoDto):Observable<{mensaje:string}>{
    return this.httpClient.post<{mensaje:string}>(environment.apiUrl + "/servicio/registrar", servicioData);
  }

  public actualizarServicio(id: number, servicioData: RegistrarServicoDto): Observable<{mensaje: string}> {
    return this.httpClient.put<{mensaje: string}>(environment.apiUrl + `/servicio/actualizar/${id}`, servicioData);
  }

  public actualizarEstadoServicio(id:number, nuevoEstado:string):Observable<{mensaje:string}>{
    return this.httpClient.put<{mensaje:string}>(environment.apiUrl + `/servicio/actualizar-estado/${id}/${nuevoEstado}`, {});
  }
}

