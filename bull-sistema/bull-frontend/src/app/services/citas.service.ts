import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment';
import { Observable } from 'rxjs';
import { CitaPdfDto, ListarCitaDto } from '../features/citas/dto/citas.respuestas.dto';
import { registrarCitaDto } from '../features/citas/dto/citas.envio.dto';

@Injectable({
  providedIn: 'root'
})
export class CitasService {

  constructor( private http:HttpClient ) { }

  listarCitas():Observable<ListarCitaDto[]> {
    return this.http.get<ListarCitaDto[]>(environment.apiUrl + '/citas/listar');
  }

  pdfCita(citaId: number): Observable<CitaPdfDto> {
    return this.http.get<CitaPdfDto>(`${environment.apiUrl}/citas/pdf/${citaId}`, {
    });
  }

  registrarCita(cita: registrarCitaDto): Observable<{mensaje:string}> {
    return this.http.post<{mensaje:string}>(environment.apiUrl + '/citas/registrar', cita);
  }

  cancelarCita(citaId: number): Observable<{mensaje: string}> {
    return this.http.put<{mensaje: string}>(
      `${environment.apiUrl}/citas/cancelar/${citaId}`,
      {}
    );
  }

  actualizarCita(citaId: number, cita: Partial<registrarCitaDto>): Observable<{mensaje: string}> {
    return this.http.put<{mensaje: string}>(
      `${environment.apiUrl}/citas/actualizar/${citaId}`,
      cita
    );
  }

  asignarCCita(citaId: number): Observable<{mensaje: string}> {
    return this.http.put<{mensaje: string}>(`${environment.apiUrl}/citas/asignar/${citaId}`, {});
  }

}
