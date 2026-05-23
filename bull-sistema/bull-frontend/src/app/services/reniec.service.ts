import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment';
import { Observable } from 'rxjs';
import { ReniecDniDto, RucResponseDto } from '../commom/dto/reniec-response.dto';

@Injectable({
  providedIn: 'root'
})
export class ReniecService {

  constructor(private httpclient: HttpClient) { }

  public consultarDni(dni: string) : Observable<ReniecDniDto>{
    return this.httpclient.get<ReniecDniDto>(environment.apiUrl + `/reniec/consultar-dni/${dni}`);
  }

  public consultarRuc(ruc: string) : Observable<RucResponseDto>{
    return this.httpclient.get<RucResponseDto>(environment.apiUrl + `/reniec/consultar-ruc/${ruc}`);
  }
}

