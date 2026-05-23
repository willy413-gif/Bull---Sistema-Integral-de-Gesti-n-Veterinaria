import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment';
import { Observable } from 'rxjs';
import { listarDetalleHistorialDto, ListarTratamientoVigenteDto } from '../features/pacientes/dto/paciente.respuestas.dto';
import { CrearTratamientoDto } from '../features/pacientes/dto/paciente.envio.dto';

@Injectable({
  providedIn: 'root'
})
export class TratamientoService {

  constructor(private http: HttpClient) { }

  public listarTratamientoPorHistorial(codigo:string): Observable <ListarTratamientoVigenteDto[]>{
    return this.http.get<ListarTratamientoVigenteDto[]>( environment.apiUrl + `/tratamientos/historial/${codigo}`);
  }

  public listarTratamientoPorDetalle(id:number): Observable <listarDetalleHistorialDto[]>{
    return this.http.get<listarDetalleHistorialDto[]>( environment.apiUrl + `/tratamientos/detalle/${id}`);
  }

  public registrarTratamiento(tratamientoData:CrearTratamientoDto): Observable<{mensaje:string}>{
    return this.http.post<{mensaje:string}>( environment.apiUrl + `/tratamientos/registrar`, tratamientoData);
  }

  public cancelarTratamiento(id:number): Observable<{mensaje:string}>{
    return this.http.put<{mensaje:string}>( environment.apiUrl + `/tratamientos/cancelar/${id}`,{});
  }

  public finalizarTratamiento(id:number): Observable<{mensaje:string}>{
    return this.http.put<{mensaje:string}>( environment.apiUrl + `/tratamientos/finalizar/${id}`,{});
  }
}
