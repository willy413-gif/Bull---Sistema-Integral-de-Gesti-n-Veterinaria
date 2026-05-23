import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment';
import { Observable } from 'rxjs';
import { ListarOrdenCompraDto, OrdenCompraPdfDto } from '../features/compras/dto/compras.respuestas.dto';
import { ActualizarCompraDto, CrearOrdenCompraDto } from '../features/compras/dto/compras.envios.dto';

@Injectable({
  providedIn: 'root'
})
export class OrdenCompraServiceService {

  constructor(private httpClient:HttpClient) { }

  public getOrdenesCompra():Observable<ListarOrdenCompraDto[]>{
    return this.httpClient.get<ListarOrdenCompraDto[]>(environment.apiUrl + "/orden-compra/listar");
  }

  public getOrdenCompraById(id: number):Observable<ListarOrdenCompraDto>{
    return this.httpClient.get<ListarOrdenCompraDto>(environment.apiUrl + `/orden-compra/obtener/${id}`);
  }

  public crearOrdenCompra(ordenData:CrearOrdenCompraDto):Observable<{mensaje:string}>{
    return this.httpClient.post<{mensaje:string}>(environment.apiUrl + "/orden-compra/crear", ordenData);
  }

  public presupuestoDisponible(id:number):Observable<{disponible:number}>{
    return this.httpClient.get<{disponible:number}>(environment.apiUrl + `/orden-compra/presupuesto/disponible/${id}`);
  }

  public actualizarOrdenCompra(id:number, ordenData:ActualizarCompraDto):Observable<{mensaje:string}>{
    return this.httpClient.put<{mensaje:string}>(environment.apiUrl + `/orden-compra/actualizar/${id}`, ordenData);
  }

  public cancelarOrdenCompra(id:number):Observable<{mensaje:string}>{
    return this.httpClient.put<{mensaje:string}>(environment.apiUrl + `/orden-compra/cancelar/${id}`, {});
  }

  public completarOrdenCompra(id:number):Observable<{mensaje:string}>{
    return this.httpClient.put<{mensaje:string}>(environment.apiUrl + `/orden-compra/completar/${id}`, {});
  }

  public obtenerOrdenCompraPdf(id:number):Observable<OrdenCompraPdfDto>{
    return this.httpClient.get<OrdenCompraPdfDto>(environment.apiUrl + `/orden-compra/pdf/${id}`, {});
  }

    public obtenerOrdenCompraMePdf(id:number):Observable<OrdenCompraPdfDto>{
    return this.httpClient.get<OrdenCompraPdfDto>(environment.apiUrl + `/orden-compra/pdf/me/${id}`, {});
  }
}
