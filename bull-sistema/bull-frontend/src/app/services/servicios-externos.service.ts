import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment';
import { Observable } from 'rxjs';
import { ListarServicosExternosDto } from '../features/servvicos-externos/dto/repuesta.serviciosExterno.dto';

@Injectable({
  providedIn: 'root'
})
export class ServiciosExternosService {

  constructor(private httpClient:HttpClient) { }

  public listarServiciosExternos():Observable<ListarServicosExternosDto[]>{
    return this.httpClient.get<ListarServicosExternosDto[]>(environment.apiUrl + "/servicio-externo/listar");
  }

  public registrarServicioExterno(servicioData:any):Observable<{mensaje:string}>{
    return this.httpClient.post<{mensaje:string}>(environment.apiUrl + "/servicio-externo/registrar", servicioData);
  }

  public actualizarServicioExterno(id: number, servicioData: any): Observable<{mensaje: string}> {
    return this.httpClient.put<{mensaje: string}>(environment.apiUrl + `/servicio-externo/actualizar/${id}`, servicioData);
  }

}
