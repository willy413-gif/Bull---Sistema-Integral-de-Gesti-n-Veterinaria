import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment';
import { crearHistorialDto } from '../features/pacientes/dto/paciente.envio.dto';
import { Observable } from 'rxjs';
import { listarHistorialDto } from '../features/pacientes/dto/paciente.respuestas.dto';

@Injectable({
  providedIn: 'root'
})
export class HistorialService {

  constructor( private http: HttpClient ) { }

  getHistorialByPacienteId(pacienteId: number): Observable<listarHistorialDto[]> {
    return this.http.get<listarHistorialDto[]>(`${environment.apiUrl}/historial/paciente/${pacienteId}`);
  }

  crearHistorial(historial: crearHistorialDto): Observable<{mensaje: string}> {
    return this.http.post<{mensaje: string}>(environment.apiUrl+`/historial/crear`, historial);
  }

  updateHistorial(id: number, codigo: string): Observable<{mensaje: string}> {
    return this.http.put<{mensaje: string}>(environment.apiUrl+`/historial/actualizar/${id}`, { codigo });
  }
}
