import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment';
import { Observable } from 'rxjs';
import { DetalleVentaListDto } from '../features/ventas/dto/venta.respuestas.dto';

@Injectable({
  providedIn: 'root'
})
export class DetalleVentaService {

  constructor(private http: HttpClient) { }

  public listarDetallesPorVenta(ventaId: number):Observable<DetalleVentaListDto[]> {
    return this.http.get<DetalleVentaListDto[]>(environment.apiUrl+`/detalle-venta/venta/${ventaId}`);
  }

  public cancelarDetalleVenta(detalleVentaId: number):Observable<{mensaje:string}> {
    return this.http.put<{mensaje:string}>(environment.apiUrl+`/detalle-venta/cancelar/${detalleVentaId}`, null);
  }
}
