/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DetalleHistorial } from './entity/detalleHistorial.entity';
import { Repository } from 'typeorm/repository/Repository';
import { listarDetalleHistorialDto } from './dto/respuestas.detalleHistorial.dto';
import { Cita } from '../citas/entity/citas.entity';
import { estadoCita } from '@/common/enums/estados.enum';

@Injectable()
export class DetalleHistorialService {
  constructor(
    @InjectRepository(DetalleHistorial, 'write')
    private readonly repo_es: Repository<DetalleHistorial>,
    @InjectRepository(DetalleHistorial, 'read')
    private readonly repo_le: Repository<DetalleHistorial>,
  ) {}

  async findById(id: number): Promise<listarDetalleHistorialDto> {
    const detalle = await this.repo_le.findOne({
      where: { id },
      relations: [
        'cita',
        'cita.encargado',
        'cita.tipoCita',
        'historial',
        'tratamientos',
        'diagnostico',
      ],
    });

    if (!detalle) {
      throw new Error('Detalle de historial no encontrado');
    }

    return {
      id: detalle.id,
      fecha: detalle.fecha,
      cita: {
        id: detalle.cita.id,
        tipoCita: {
          id: detalle.cita.tipoCita.id,
          nombre: detalle.cita.tipoCita.nombre,
          tipo: detalle.cita.tipoCita.tipo,
        },
        encargado: detalle.cita.encargado
          ? {
              dni: detalle.cita.encargado.dni,
              nombre: detalle.cita.encargado.nombre,
            }
          : null,
        estado: detalle.cita.estado,
      },
      tratamientos: detalle.tratamientos
        ? detalle.tratamientos.map((tratamiento) => ({
            id: tratamiento.id,
            nombre: tratamiento.nombre,
            descripcion: tratamiento.descripcion,
            estado: tratamiento.estado,
            fechaInicio: tratamiento.fechaInicio,
            fechaFin: tratamiento.fechaFin,
          }))
        : null,
      diagnostico: detalle.diagnostico
        ? {
            id: detalle.diagnostico.id,
            diagnostico: detalle.diagnostico.diagnostico,
            sintomas: detalle.diagnostico.sintomas,
          }
        : null,
      receta: detalle.receta || '', // Agregar la receta
    };
  }

  async ActualizarDetalleHistorial(
    id: number,
    receta: string,
  ): Promise<{ mensaje: string }> {
    await this.repo_es.manager.transaction(async (entityManager) => {
      const detalleHistorial = await entityManager.findOne(DetalleHistorial, {
        where: { id },
        relations: ['cita'],
      });
      if (!detalleHistorial) {
        throw new Error('Detalle de historial no encontrado');
      }

      await entityManager.update(DetalleHistorial, id, {
        receta,
        fecha: new Date(),
      });

      await entityManager.update(Cita, detalleHistorial.cita.id, {
        estado: estadoCita.ATENDIDA,
      });
    });
    return { mensaje: 'Detalle de historial procesado exitosamente' };
  }
}
