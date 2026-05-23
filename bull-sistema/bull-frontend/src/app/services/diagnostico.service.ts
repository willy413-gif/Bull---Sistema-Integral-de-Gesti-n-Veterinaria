import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment';
import { agregarDetalleVentaDto } from '../features/pacientes/dto/paciente.envio.dto';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class DiagnosticoService {

  constructor(private http: HttpClient) { }

  public agregarDiagnostico(detalleId: number, data: agregarDetalleVentaDto):Observable<{mensaje:string}>{
    return this.http.post<{mensaje:string}>(environment.apiUrl+`/diagnostico/registrar/${detalleId}`, data);
  }

  public editarDiagnostico(detalleId: number, data: Partial<agregarDetalleVentaDto>):Observable<{mensaje:string}>{
    return this.http.put<{mensaje:string}>(environment.apiUrl+`/diagnostico/editar/${detalleId}`, data);
  }
}
