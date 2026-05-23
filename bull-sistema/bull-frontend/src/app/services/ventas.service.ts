import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment';
import { Observable, timeout, catchError, throwError } from 'rxjs';
import { VentaListDto, ventaPdf } from '../features/ventas/dto/venta.respuestas.dto';
import { RegistrarVentaDto, RegistrarVentaRapidaDto } from '../features/ventas/dto/venta.envio.dto';

@Injectable({
  providedIn: 'root'
})
export class VentasService {

  constructor(private http: HttpClient) { }

  public listarVentas():Observable<VentaListDto[]>{
    return this.http.get<VentaListDto[]>(environment.apiUrl + "/venta/listar")
      .pipe(
        timeout(15000), // 15 segundos timeout
        catchError(error => {
          if (error.name === 'TimeoutError') {
            return throwError(() => new Error('La consulta está tomando demasiado tiempo. Verifica la conexión con el servidor.'));
          }
          return throwError(() => error);
        })
      );
  }

  public registrarVenta(ventaData:RegistrarVentaDto):Observable<{mensaje:string}>{
    return this.http.post<{mensaje:string}>(environment.apiUrl + "/venta/registrar", ventaData);
  }

  public registrarVentaRapida(ventaData:RegistrarVentaRapidaDto):Observable<{mensaje:string}>{
    return this.http.post<{mensaje:string}>(environment.apiUrl + "/venta/registrar-rapida", ventaData);
  }

  public obtenerNumero(tipo: string): Observable<number> {
    return this.http.get<number>(environment.apiUrl + `/venta/numero/${tipo}`);
  }

  public generarPdf(id: number): Observable<ventaPdf> {
    return this.http.get<ventaPdf>(environment.apiUrl + `/venta/pdf/${id}`);
  }
}
