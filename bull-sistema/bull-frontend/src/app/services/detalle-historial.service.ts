import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment';
import { Observable } from 'rxjs/internal/Observable';

@Injectable({
  providedIn: 'root'
})
export class DetalleHistorialService {

  constructor(private http: HttpClient) { }

  public obtenerDetalleHistorial(id: number){
    return this.http.get<any>(environment.apiUrl+`/detalle-historial/${id}`);
  }

  public procesarDetalleHistorial(id: number, receta: string):Observable<{mensaje:string}>{
    return this.http.put<{mensaje:string}>(environment.apiUrl+`/detalle-historial/procesar/${id}`, {receta});
  }
}
