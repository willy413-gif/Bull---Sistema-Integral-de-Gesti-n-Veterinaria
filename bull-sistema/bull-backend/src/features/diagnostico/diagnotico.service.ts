import { Injectable } from '@nestjs/common';
import { Diagnostico } from './entity/detalleVenta.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { DetalleHistorial } from '../detalle-historial/entity/detalleHistorial.entity';
import { agregarDettalleVentaDto } from './dto/peticones.diagnostico.dto';
import { JwtPayload } from '@/common/types/jwt-payload.type';

@Injectable()
export class DiagnosticoService {
  constructor(
    @InjectRepository(Diagnostico, 'write')
    private readonly repo_es: Repository<Diagnostico>,
    @InjectRepository(Diagnostico, 'read')
    private readonly repo_le: Repository<Diagnostico>,
  ) {}

  async crearDiagnostico(
    detalleId: number,
    data: agregarDettalleVentaDto,
  ): Promise<{ mensaje: string }> {
    const diagnostico = this.repo_es.create({
      diagnostico: data.diagnostico,
      sintomas: data.sintomas,
      detalleHistorial: { id: detalleId } as DetalleHistorial,
    });
    await this.repo_es.save(diagnostico);
    return { mensaje: 'Diagnóstico creado' };
  }

  async editarDiagnostico(
    idDetalle: number,
    data: Partial<agregarDettalleVentaDto>,
    user: JwtPayload,
  ): Promise<{ mensaje: string }> {
    const existe = await this.repo_es.findOne({
      where: { detalleHistorial: { id: idDetalle } },
      relations: [
        'detalleHistorial',
        'detalleHistorial.cita',
        'detalleHistorial.cita.encargado',
      ],
    });

    if (!existe) {
      throw new Error('Diagnóstico no encontrado');
    }

    if (existe.detalleHistorial.cita.encargado.id !== parseInt(user.sub)) {
      throw new Error('No autorizado para editar este diagnóstico');
    }

    await this.repo_es.update({ id: existe.id }, data);

    return { mensaje: 'Diagnóstico actualizado' };
  }
}
