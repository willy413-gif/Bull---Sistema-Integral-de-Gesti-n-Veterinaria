import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { listarPacientes, listarRazaDto, TipoAnimal } from '../features/pacientes/dto/paciente.respuestas.dto';
import { crearPacienteDto, crearRazaDto } from '../features/pacientes/dto/paciente.envio.dto';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class PacientesService {

  constructor(private http: HttpClient) { }

  listarPacientes():Observable <listarPacientes[]> {
    return this.http.get<listarPacientes[]>(environment.apiUrl + '/paciente/listar');
  }

  obtenerPaciente(id: number): Observable<listarPacientes> {
    return this.http.get<listarPacientes>(`${environment.apiUrl}/paciente/${id}`);
  }

  crearPaciente(data: crearPacienteDto): Observable<{mensaje: string}> {
    return this.http.post<{mensaje: string}>(environment.apiUrl + '/paciente/registrar', data);
  }

  actualizarPaciente(id: number, data: crearPacienteDto): Observable<{mensaje: string}> {
    return this.http.put<{mensaje: string}>(`${environment.apiUrl}/paciente/actualizar/${id}`, data);
  }

  listarRasas(tipoAnimalId: number): Observable<listarRazaDto[]> {
    return this.http.get<listarRazaDto[]>(`${environment.apiUrl}/tipo-raza/listar/${tipoAnimalId}`);
  }

  registrarRaza(raza: crearRazaDto): Observable<{mensaje: string}> {
    return this.http.post<{mensaje: string}>(environment.apiUrl + '/tipo-raza/registrar', raza);
  }

  actualizarRaza(id: number, raza: Partial<crearRazaDto>): Observable<{mensaje: string}> {
    return this.http.put<{mensaje: string}>(`${environment.apiUrl}/tipo-raza/actualizar/${id}`, raza);
  }

  listarTipoanimales(): Observable<TipoAnimal[]> {
    return this.http.get<TipoAnimal[]>(environment.apiUrl + '/tipo-animal/listar');
  }

  registrarAnimal(nombre: string): Observable<{mensaje: string}> {
    return this.http.post<{mensaje: string}>(environment.apiUrl + '/tipo-animal/registrar', { nombre });
  }

  actualizarAnimal(id: number, nombre: string): Observable<{mensaje: string}> {
    return this.http.put<{mensaje: string}>(`${environment.apiUrl}/tipo-animal/actualizar/${id}`, { nombre });
  }
}
