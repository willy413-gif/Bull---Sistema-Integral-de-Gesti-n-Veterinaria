import { Injectable } from '@angular/core';
import { allAlmacen, DetalleAlamacen } from '../features/almacen/dto/almacen.respuestas';
import { Observable } from 'rxjs/internal/Observable';
import { environment } from '../../environments/environment.development';
import { HttpClient } from '@angular/common/http';
import { actualizarAlmacenDto, crearAlmacenDto } from '../features/almacen/dto/almacen.envio.dto';

@Injectable({
  providedIn: 'root'
})
export class AlmacenService {

  constructor(private httpClient:HttpClient) { }

  public getALL(): Observable<allAlmacen[]> {
    return this.httpClient.get<allAlmacen[]>(environment.apiUrl + "/almacen/listar");
  }

  public setAlmacen(almacen: crearAlmacenDto): Observable<{message: string}> {
    return this.httpClient.post<{message: string}>(environment.apiUrl + "/almacen/Registrar", almacen);
  }

  public cambiarEstadoAlmacen(id: number, nuevoEstado: string): Observable<{message: string}> {
    return this.httpClient.put<{message: string}>(`${environment.apiUrl}/almacen/updateStatus/${id}/${nuevoEstado}`, {});
  }

  public actualizarAlmacen(id: number, almacen: Partial<actualizarAlmacenDto>): Observable<{message: string}> {
    return this.httpClient.put<{message: string}>(`${environment.apiUrl}/almacen/update/${id}`, almacen);
  }

  public getDetalleAlmacen(id: number): Observable<DetalleAlamacen> {
    return this.httpClient.get<DetalleAlamacen>(`${environment.apiUrl}/almacen/detalle/${id}`);
  }
}
