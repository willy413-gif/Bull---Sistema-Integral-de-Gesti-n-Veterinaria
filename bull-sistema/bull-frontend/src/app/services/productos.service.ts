import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment';
import { Observable } from 'rxjs';
import { ListarProductoDto } from '../features/oferta/dto/oferta.repuesta.dto';
import { RegistrarProductoDto } from '../features/oferta/dto/oferta.envio.dto';

@Injectable({
  providedIn: 'root'
})
export class ProductosService {

  constructor(private httpClient:HttpClient) { }

  public listarProductos():Observable<ListarProductoDto[]>{
    return this.httpClient.get<ListarProductoDto[]>(environment.apiUrl + "/producto/listar");
  }

  public getProductoPorId(id: number): Observable<ListarProductoDto> {
    return this.httpClient.get<ListarProductoDto>(environment.apiUrl + `/producto/buscar/${id}`);
  }

  public registrarProducto(productoData:RegistrarProductoDto):Observable<{mensaje:string}>{
    return this.httpClient.post<{mensaje:string}>(environment.apiUrl + "/producto/registrar", productoData);
  }

  public actualizarProducto(id:number, productoData:RegistrarProductoDto):Observable<{mensaje:string}>{
    return this.httpClient.put<{mensaje:string}>(environment.apiUrl + `/producto/actualizar/${id}`, productoData);
  }

  public actualizarEstadoProducto(id: number, nuevoEstado: string): Observable<{ mensaje: string }> {
    return this.httpClient.put<{ mensaje: string }>(environment.apiUrl + `/producto/actualizar/estado/${id}/${nuevoEstado}`, {});
  }

}
