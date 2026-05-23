/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { Injectable } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';

import { ReniecDniDto } from './dto/reniec-response.dto';
import { HttpCustomException } from '@/common/exceptions/http-custom.exception';
import { RucResponseDto } from './dto/ruc-response.dto';

@Injectable()
export class ReniecService {
  private readonly baseUrlDni: string;
  private readonly baseUrlRuc: string;
  private readonly token: string;

  constructor(
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
  ) {
    const baseUrlDni = this.configService.get<string>('reniec.url_dni');
    const baseUrlRuc = this.configService.get<string>('reniec.url_ruc');
    const token = this.configService.get<string>('reniec.token');
    if (!baseUrlDni || !baseUrlRuc || !token) {
      throw new Error(
        'RENIEC configuration is missing: url or token is undefined',
      );
    }
    this.baseUrlDni = baseUrlDni;
    this.baseUrlRuc = baseUrlRuc;
    this.token = token;
  }

  async consultarDni(dni: string): Promise<ReniecDniDto> {
    const response = await firstValueFrom(
      this.httpService.get(`${this.baseUrlDni}/${dni}`, {
        headers: {
          Authorization: `Bearer ${this.token}`,
          'Content-Type': 'application/json',
        },
      }),
    );

    // Debug: Ver la estructura completa de la respuesta
    console.log('=== RESPUESTA COMPLETA DE LA API ===');
    console.log('Status:', response.status);
    console.log('Data completa:', JSON.stringify(response.data, null, 2));

    if (response.data.success === false) {
      throw new HttpCustomException(404, 'DNI no encontrado en RENIEC');
    }

    if (response.status == 429) {
      throw new HttpCustomException(429, 'MAXIMO DE CONSULTAS DIARIAS');
    }

    if (response.status != 200) {
      throw new HttpCustomException(503, 'Error al consultar RENIEC');
    }

    // Adaptar según la estructura real de la API
    const apiData = response.data;
    return {
      success: true,
      data: {
        dni: apiData.dni,
        nombres: apiData.nombres,
        apellido_paterno: apiData.apellidoPaterno,
        apellido_materno: apiData.apellidoMaterno,
        codigo_verificacion: apiData.codVerifica,
      },
    };
  }

  async consultarRuc(ruc: string): Promise<RucResponseDto> {
    const response = await firstValueFrom(
      this.httpService.get(`${this.baseUrlRuc}${ruc}`, {
        headers: {
          Authorization: `Bearer ${this.token}`,
          'Content-Type': 'application/json',
        },
      }),
    );

    // Debug: Ver la estructura completa de la respuesta
    console.log('=== RESPUESTA COMPLETA DE LA API ===');
    console.log('Status:', response.status);
    console.log('Data completa:', JSON.stringify(response.data, null, 2));

    if (response.data.success === false) {
      throw new HttpCustomException(404, 'RUC no encontrado en RENIEC');
    }

    if (response.status == 429) {
      throw new HttpCustomException(429, 'MAXIMO DE CONSULTAS DIARIAS');
    }

    if (response.status != 200) {
      throw new HttpCustomException(503, 'Error al consultar RENIEC');
    }

    // Adaptar según la estructura real de la API
    const apiData = response.data;

    return {
      success: true,
      data: {
        tipoDocumento: apiData.tipoDocumento,
        numeroDocumento: apiData.numeroDocumento,
        nombre: apiData.nombre,
        estado: apiData.estado,
        condicion: apiData.condicion,
        direccion: apiData.direccion,
        departamento: apiData.departamento,
        provincia: apiData.provincia,
        distrito: apiData.distrito,
      },
    };
  }
}
