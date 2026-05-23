import { Injectable } from '@nestjs/common';
import { Servicio } from './entity/servicio.entity';
import { RedisService } from '@/cache/redis.service';
import { InjectRepository } from '@nestjs/typeorm/dist/common/typeorm.decorators';
import { Repository } from 'typeorm/repository/Repository';
import { listarServicoDto } from './dto/response.servicio.dto';
import { registrarServicoDto } from './dto/request.servicio.dto';
import { estadoServicio } from '@/common/enums/estados.enum';

@Injectable()
export class ServicioService {
  constructor(
    @InjectRepository(Servicio, 'write')
    private readonly repo_es: Repository<Servicio>,
    @InjectRepository(Servicio, 'read')
    private readonly repo_le: Repository<Servicio>,
    private readonly redisService: RedisService,
  ) {}

  async findAll(): Promise<listarServicoDto[]> {
    return this.repo_le.find();
  }

  async findById(id: number): Promise<listarServicoDto> {
    const servicio = await this.repo_le.findOne({ where: { id } });
    if (!servicio) {
      throw new Error('Servicio no encontrado');
    }
    return servicio;
  }

  async createServicio(data: Partial<registrarServicoDto>) {
    const existe = await this.repo_le.findOne({
      where: { nombre: data.nombre },
    });
    if (existe) {
      throw new Error('El servicio con este nombre ya existe');
    }
    const nuevoServicio = this.repo_es.create({
      ...data,
      fechaCreacion: new Date(),
      codigo: await this.generarCodigoServicio(),
    });
    await this.repo_es.save(nuevoServicio);
    return { mensaje: 'Servicio creado exitosamente' };
  }

  async updateServicio(id: number, data: Partial<registrarServicoDto>) {
    const servicio = await this.repo_es.findOne({ where: { id } });
    if (!servicio) {
      throw new Error('Servicio no encontrado');
    }
    Object.assign(servicio, data);
    return this.repo_es.save(servicio);
  }

  async updateStatus(id: number, estado: string) {
    const servicio = await this.repo_es.findOne({ where: { id } });
    if (!servicio) {
      throw new Error('Servicio no encontrado');
    }
    const resultado = await this.repo_es.update(id, {
      estado: estado as estadoServicio,
    });

    if (resultado.affected === 0) {
      throw new Error('No se pudo actualizar el estado del servicio');
    }
    return { mensaje: 'Estado actualizado correctamente' };
  }

  async generarCodigoServicio(): Promise<string> {
    const ultimoServicio = await this.repo_le.find({
      order: { id: 'DESC' },
      take: 1,
    });

    const siguienteId =
      ultimoServicio.length > 0 ? ultimoServicio[0].id + 1 : 1;
    const nuevoCodigo = `S${siguienteId.toString().padStart(4, '0')}`;

    return nuevoCodigo;
  }
}
