import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment';
import { Observable } from 'rxjs';
import { ListarEmpleadoDto } from '../features/empleados/dto/empleado.repuestas.dto';
import { CrearEmpleadoDto } from '../features/empleados/dto/empledo.evios.dto';
import { DashboardAdminDto, DashboardRecepcionistaDto, DashboardVeterinarioDto } from '../features/dashboard/dto/respuetas.dash';


@Injectable({
  providedIn: 'root'
})
export class EmpleadosService {

  constructor(private httpClient:HttpClient) { }

  public listarEmpleados():Observable<ListarEmpleadoDto[]>{
    return this.httpClient.get<ListarEmpleadoDto[]>(environment.apiUrl + "/employee/listar");
  }

  public dashboardRecepcionista(fechaInicio: Date, fechaFin: Date): Observable<DashboardRecepcionistaDto> {
    const inicioStr = fechaInicio.toISOString().split('T')[0];
    const finStr = fechaFin.toISOString().split('T')[0];
    const url = environment.apiUrl + `/employee/dashboard/recepcionista/${inicioStr}/${finStr}`;
    return this.httpClient.get<DashboardRecepcionistaDto>(url);
  }

  public dashboardVeterinario(fechaInicio: Date, fechaFin: Date): Observable<DashboardVeterinarioDto> {
    const inicioStr = fechaInicio.toISOString().split('T')[0];
    const finStr = fechaFin.toISOString().split('T')[0];
    const url = environment.apiUrl + `/employee/dashboard/veterinario/${inicioStr}/${finStr}`;
    return this.httpClient.get<DashboardVeterinarioDto>(url);
  }

  public dashboardAdmin(fechaInicio: Date, fechaFin: Date): Observable<DashboardAdminDto> {
    const inicioStr = fechaInicio.toISOString().split('T')[0];
    const finStr = fechaFin.toISOString().split('T')[0];
    const url = environment.apiUrl + `/employee/dashboard/admin/${inicioStr}/${finStr}`;
    return this.httpClient.get<DashboardAdminDto>(url);
  }

  public registrarEmpleados(data: CrearEmpleadoDto):Observable<CrearEmpleadoDto>{
    return this.httpClient.post<CrearEmpleadoDto>(environment.apiUrl + "/employee/crear",data);
  }

  public actualizarEstadoEmpleado(id:number, estado:string):Observable<{message:string}>{
    return this.httpClient.put<{message:string}>(environment.apiUrl + `/employee/estado/${id}/${estado}`,{});
  }

  public actualizarEmpleado(id:number, data: Partial<CrearEmpleadoDto>):Observable<{message: string}>{
    return this.httpClient.put<{message: string}>(environment.apiUrl + `/employee/actualizar/${id}`,data);
  }

  public eliminarEmpleado(id:number):Observable<{message:string}>{
    return this.httpClient.delete<{message:string}>(environment.apiUrl + `/employee/eliminar/${id}`);
  }
}
