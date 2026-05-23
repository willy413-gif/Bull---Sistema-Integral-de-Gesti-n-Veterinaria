import { Injectable } from '@nestjs/common';
import { Repository } from 'typeorm/repository/Repository';
import { Historial } from './entity/historial.entity';
import { InjectRepository } from '@nestjs/typeorm/dist/common/typeorm.decorators';
import { listarHistorialDto } from './dto/respuestas.historial.dto';
import { crearAlmacen } from './dto/peticiones.historial.dto';
import { Paciente } from '../paciente/entity/paciente.entity';
import { HttpCustomException } from '@/common/exceptions/http-custom.exception';

@Injectable()
export class HistorialService {
  constructor(
    @InjectRepository(Historial, 'write')
    private readonly repo_es: Repository<Historial>,
    @InjectRepository(Historial, 'read')
    private readonly repo_le: Repository<Historial>,
  ) {}

  async findByPaciente(pacienteId: number): Promise<listarHistorialDto[]> {
    const historiales = await this.repo_le.find({
      where: { paciente: { id: pacienteId } },
      relations: [
        'detalleHistorial',
        'detalleHistorial.tratamientos',
        'detalleHistorial.diagnostico',
        'detalleHistorial.cita',
        'detalleHistorial.cita.tipoCita',
        'detalleHistorial.cita.encargado',
        'paciente',
      ],
    });

    if (historiales.length === 0) {
      throw new HttpCustomException(
        404,
        'No se encontraron historiales para el paciente dado',
      );
    }
    return historiales.map((historial) => ({
      id: historial.id,
      codigo: historial.codigo,
      fechaCreacion: historial.fechaCreacion,
      detalleHistorial: historial.detalleHistorial
        ? historial.detalleHistorial.map((detalle) => ({
            id: detalle.id,
            fecha: detalle.fecha,
            receta: detalle.receta,
            cita: {
              id: detalle.cita.id,
              estado: detalle.cita.estado,
              tipoCita: {
                id: detalle.cita.tipoCita.id,
                nombre: detalle.cita.tipoCita.nombre,
              },
              encargado: detalle.cita.encargado
                ? {
                    dni: detalle.cita.encargado.dni,
                    nombre: detalle.cita.encargado.nombre,
                  }
                : null,
            },
          }))
        : null,
      paciente: {
        id: historial.paciente.id,
        nombre: historial.paciente.nombre,
        estado: historial.paciente.estado,
      },
    }));
  }

  async findByCodigo(codigo: string) {
    const historial = await this.repo_le.findOne({
      where: { codigo: codigo },
      relations: ['paciente', 'paciente.cliente'],
    });

    if (!historial) {
      throw new HttpCustomException(404, 'Historial no encontrado');
    }
    return historial;
  }

  async crearHistorial(historial: crearAlmacen) {
    const existe = await this.repo_le.findOne({
      where: {
        paciente: { id: historial.pacienteId },
      },
    });
    if (existe) {
      throw new Error('El paciente ya tiene un historial registrado');
    }

    const nuevoHistorial = this.repo_es.create({
      codigo: historial.codigo,
      fechaCreacion: new Date(),
      paciente: { id: historial.pacienteId } as Paciente,
    });
    await this.repo_es.save(nuevoHistorial);
    return { mensaje: 'Historial registrado exitosamente' };
  }

  async updateHistorial(id: number, codigo: string) {
    const result = await this.repo_es.update(id, { codigo: codigo });
    if (result.affected === 0) {
      throw new Error('Historial no encontrado');
    }
    return { mensaje: 'Historial actualizado exitosamente' };
  }
}
