import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ServicioExterno } from './entity/serviciocExterno.entity';
import { Repository } from 'typeorm/repository/Repository';
import { ListarServicosExternosDto } from './dto/response.productos.dto';
import { HttpCustomException } from '@/common/exceptions/http-custom.exception';
import { RegistrarServicioExternoDto } from './dto/request.producto.dto';

@Injectable()
export class ServicioExternoService {
  constructor(
    @InjectRepository(ServicioExterno, 'write')
    private readonly repo_es: Repository<ServicioExterno>,
    @InjectRepository(ServicioExterno, 'read')
    private readonly repo_le: Repository<ServicioExterno>,
  ) {}

  async findAll(): Promise<ListarServicosExternosDto[]> {
    return this.repo_le.find();
  }

  async findById(id: number): Promise<ListarServicosExternosDto> {
    const servicio = await this.repo_le.findOne({ where: { id } });
    if (!servicio || servicio == null) {
      throw new HttpCustomException(404, 'Servicio Externo no encontrado');
    }
    return servicio;
  }

  async create(data: RegistrarServicioExternoDto) {
    const nuevoServicio = this.repo_es.create(data);
    return this.repo_es.save(nuevoServicio);
  }

  async update(id: number, data: Partial<RegistrarServicioExternoDto>) {
    const servicio = await this.repo_es.findOne({ where: { id } });
    if (!servicio || servicio == null) {
      throw new HttpCustomException(404, 'Servicio Externo no encontrado');
    }
    const respuesta = await this.repo_es.update(id, data);
    if (respuesta.affected === 0) {
      throw new HttpCustomException(500, 'No se pudo actualizar el servicio');
    }
    return { message: 'Servicio Externo actualizado correctamente' };
  }
}
