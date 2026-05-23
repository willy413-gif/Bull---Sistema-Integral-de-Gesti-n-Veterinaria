/* eslint-disable @typescript-eslint/no-unsafe-enum-comparison */
import { Injectable } from '@nestjs/common';
import { Tratamiento } from './entity/tratamiento.entity';
import { Repository } from 'typeorm/repository/Repository';
import { InjectRepository } from '@nestjs/typeorm';
import { CrearTratamientoDto } from './dto/peticiones.tratamiento.dto';
import { DetalleHistorial } from '../detalle-historial/entity/detalleHistorial.entity';
import { estadoTratamiento } from '@/common/enums/estados.enum';
import { HttpCustomException } from '@/common/exceptions/http-custom.exception';
import {
  ListarTratamientoDto,
  ListarTratamientoVigenteDto,
} from './dto/respuestas.tratamiento.dto';
import { Historial } from '../historial/entity/historial.entity';
import { JwtPayload } from '@/common/types/jwt-payload.type';
import { RoleUser } from '@/common/enums/roles.enum';

@Injectable()
export class TratamientosService {
  constructor(
    @InjectRepository(Tratamiento, 'write')
    private readonly repo_es: Repository<Tratamiento>,
    @InjectRepository(Tratamiento, 'read')
    private readonly repo_le: Repository<Tratamiento>,
  ) {}

  async findAllByHistorial(
    codigo: string,
  ): Promise<ListarTratamientoVigenteDto[]> {
    const tratamientos = await this.repo_le.find({
      relations: [
        'detalleHistorial',
        'detalleHistorial.diagnostico',
        'detalleHistorial.historial',
      ],
      where: {
        estado: estadoTratamiento.EN_PROGRESO,
        detalleHistorial: {
          historial: { codigo: codigo } as Historial,
        } as DetalleHistorial,
      },
    });

    // Filtrar tratamientos que no tengan detalleHistorial
    const tratamientosValidos = tratamientos.filter(
      (tratamiento) => tratamiento.detalleHistorial != null,
    );

    return tratamientosValidos.map((tratamiento) => {
      return {
        id: tratamiento.id,
        nombre: tratamiento.nombre,
        descripcion: tratamiento.descripcion,
        fechaInicio: tratamiento.fechaInicio,
        fechaFin: tratamiento.fechaFin,
        idDetalleHistorial: {
          id: tratamiento.detalleHistorial?.id,
          diagnostico: tratamiento.detalleHistorial?.diagnostico
            ? {
                id: tratamiento.detalleHistorial.diagnostico.id,
                diagnostico:
                  tratamiento.detalleHistorial.diagnostico.diagnostico,
                sintomas: tratamiento.detalleHistorial.diagnostico.sintomas,
              }
            : null,
        },
      };
    });
  }

  async findByDetalle(id: number): Promise<ListarTratamientoDto | null> {
    const tratamiento = await this.repo_le.findOne({
      where: { detalleHistorial: { id: id } as DetalleHistorial },
      relations: ['detalleHistorial'],
    });
    if (!tratamiento) {
      return null;
    }
    return {
      id: tratamiento.id,
      nombre: tratamiento.nombre,
      descripcion: tratamiento.descripcion,
      estado: tratamiento.estado,
      fechaInicio: tratamiento.fechaInicio,
      fechaFin: tratamiento.fechaFin,
    };
  }

  async createTratamiento(
    data: CrearTratamientoDto,
  ): Promise<{ mensaje: string }> {
    const tratamiento = this.repo_es.create({
      ...data,
      detalleHistorial: { id: data.idDetalleHistorial } as DetalleHistorial,
    });

    await this.repo_es.save(tratamiento);
    return { mensaje: 'Tratamiento creado' };
  }

  async cancelarTratamiento(
    id: number,
    user: JwtPayload,
  ): Promise<{ mensaje: string }> {
    const tratamiento = await this.repo_le.findOne({
      where: { id },
      relations: [
        'detalleHistorial',
        'detalleHistorial.cita',
        'detalleHistorial.cita.encargado',
      ],
    });

    if (!tratamiento) {
      throw new HttpCustomException(404, 'Tratamiento no encontrado');
    }

    if (
      tratamiento.detalleHistorial.cita.encargado.id !== parseInt(user.sub) &&
      user.role !== RoleUser.ADMIN
    ) {
      throw new HttpCustomException(
        403,
        'No puedes cancelar un tratamiento que no te pertenece',
      );
    }

    if (tratamiento.estado !== estadoTratamiento.EN_PROGRESO) {
      throw new HttpCustomException(
        400,
        'El tratamiento ya está cancelado o completado',
      );
    }

    tratamiento.estado = estadoTratamiento.CANCELADO;
    await this.repo_es.save(tratamiento);
    return { mensaje: 'Tratamiento cancelado' };
  }

  async completarTratamiento(
    id: number,
    user: JwtPayload,
  ): Promise<{ mensaje: string }> {
    const tratamiento = await this.repo_le.findOne({
      where: { id },
      relations: [
        'detalleHistorial',
        'detalleHistorial.cita',
        'detalleHistorial.cita.encargado',
      ],
    });

    if (!tratamiento) {
      throw new HttpCustomException(404, 'Tratamiento no encontrado');
    }

    if (
      tratamiento.detalleHistorial.cita.encargado.id !== parseInt(user.sub) &&
      user.role !== RoleUser.ADMIN
    ) {
      throw new HttpCustomException(
        403,
        'No se puede completar el tratamiento porque la cita asociada ya ha sido completada',
      );
    }

    if (tratamiento.estado !== estadoTratamiento.EN_PROGRESO) {
      throw new HttpCustomException(
        400,
        'El tratamiento ya está cancelado o completado',
      );
    }

    tratamiento.estado = estadoTratamiento.COMPLETADO;
    await this.repo_es.save(tratamiento);
    return { mensaje: 'Tratamiento completado' };
  }
}
