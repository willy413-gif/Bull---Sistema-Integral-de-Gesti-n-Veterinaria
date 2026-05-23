import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment.development';
import { ListarDetalleCompraDto } from '../features/compras/dto/compras.respuestas.dto';
import { Observable } from 'rxjs/internal/Observable';
import { AgregarDetalleAOrdenDto, ProcesarDetalleCompraDto } from '../features/compras/dto/compras.envios.dto';

@Injectable({
  providedIn: 'root'
})
export class DellaCompraService {

  constructor(private httpClient:HttpClient) { }

  public listarDetallesCompra(id:number):Observable<ListarDetalleCompraDto[]>{
    return this.httpClient.get<ListarDetalleCompraDto[]>(environment.apiUrl + `/detalle-compra/listar/${id}`);
  }

  public listarMisDetallesCompra(ordenId:number):Observable<ListarDetalleCompraDto[]>{
    return this.httpClient.get<ListarDetalleCompraDto[]>(environment.apiUrl + `/detalle-compra/listar/asignados/${ordenId}/me`);
  }

  public agregarDetalleCompra(id:number, detalles:AgregarDetalleAOrdenDto):Observable<{mensaje:string}>{
    return this.httpClient.post<{mensaje:string}>(environment.apiUrl + `/detalle-compra/agregar/${id}`, detalles);
  }

  public asignarmeEncargado(id:number):Observable<{mensaje:string}>{
    return this.httpClient.put<{mensaje:string}>(environment.apiUrl + `/detalle-compra/asignar-encargado/${id}/me`, {});
  }

  public asignarDetalleCompra(detalleId:number, encargadoId:number):Observable<{mensaje:string}>{
    return this.httpClient.put<{mensaje:string}>(environment.apiUrl + `/detalle-compra/asignar/${detalleId}/${encargadoId}`, {});
  }

  public desasignarDetalleCompra(id:number):Observable<{mensaje:string}>{
    return this.httpClient.put<{mensaje:string}>(environment.apiUrl + `/detalle-compra/desasignar/${id}`, {});
  }

  public procesarDetalleCompra(id:number, detalleData:ProcesarDetalleCompraDto):Observable<{mensaje:string}>{
    return this.httpClient.put<{mensaje:string}>(environment.apiUrl + `/detalle-compra/procesar/${id}`, detalleData);
  }

  public actulizarDetalleCompra(id:number, detalleData:AgregarDetalleAOrdenDto):Observable<{mensaje:string}>{
    return this.httpClient.put<{mensaje:string}>(environment.apiUrl + `/detalle-compra/actualizar/${id}`, detalleData);
  }

  public cancelarDetalleCompra(id:number):Observable<{mensaje:string}>{
    return this.httpClient.put<{mensaje:string}>(environment.apiUrl + `/detalle-compra/cancelar/${id}`, {});
  }

  public eliminarDetalleCompra(id:number):Observable<{mensaje:string}>{
    return this.httpClient.delete<{mensaje:string}>(environment.apiUrl + `/detalle-compra/eliminar/${id}`);
  }

}
