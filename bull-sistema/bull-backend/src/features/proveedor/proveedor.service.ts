/* eslint-disable @typescript-eslint/no-unsafe-enum-comparison */
/* eslint-disable @typescript-eslint/no-unsafe-argument */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import { Injectable } from '@nestjs/common';
import { Proveedor } from './entity/proveedor.entity';
import { RedisService } from '@/cache/redis.service';
import { InjectRepository } from '@nestjs/typeorm/dist/common/typeorm.decorators';
import { Repository } from 'typeorm/repository/Repository';
import { ListarProveedorDto } from './dto/response.proveedor.dto';
import { RegistraProvedorDto } from './dto/request.proveedor.dto';
import { estadoProveedor } from '@/common/enums/estados.enum';
import { ReniecService } from '@/reniec/reniec.service';
import { tipoDocumento } from '@/common/enums/tipos.enum';

@Injectable()
export class ProveedorService {
  constructor(
    @InjectRepository(Proveedor, 'write')
    private readonly repo_es: Repository<Proveedor>,
    @InjectRepository(Proveedor, 'read')
    private readonly repo_le: Repository<Proveedor>,
    private readonly redisService: RedisService,
    private readonly reniecService: ReniecService,
  ) {}

  async findAll(): Promise<ListarProveedorDto[]> {
    const proveedores = await this.repo_le.find({ relations: ['ventas'] });

    return proveedores.map((proveedor) => ({
      id: proveedor.id,
      nombre: proveedor.nombre,
      telefono: proveedor.telefono,
      docIdentidad: proveedor.docIdentidad,
      tipoDoc: proveedor.tipoDoc,
      direccion: proveedor.direccion,
      correo: proveedor.correo,
      estado: proveedor.estado,
      fechaCreacion: proveedor.fechaCreacion,
      description: proveedor.description,
      tipoProveedor: proveedor.tipoProveedor,
      especialidad: proveedor.especialidad,
      totalVentas: proveedor.ventas?.length || 0,
    }));
  }

  async findByDocumento(docIdentidad: string): Promise<ListarProveedorDto> {
    const proveedor = await this.repo_le.findOne({
      where: { docIdentidad },
      relations: ['ventas'],
    });

    if (!proveedor) {
      throw new Error('Proveedor no encontrado');
    }

    return {
      id: proveedor.id,
      nombre: proveedor.nombre,
      telefono: proveedor.telefono,
      docIdentidad: proveedor.docIdentidad,
      tipoDoc: proveedor.tipoDoc,
      direccion: proveedor.direccion,
      correo: proveedor.correo,
      estado: proveedor.estado,
      fechaCreacion: proveedor.fechaCreacion,
      description: proveedor.description,
      tipoProveedor: proveedor.tipoProveedor,
      especialidad: proveedor.especialidad,
      totalVentas: proveedor.ventas?.length || 0,
    };
  }

  async findById(id: number): Promise<ListarProveedorDto> {
    const proveedor = await this.repo_le.findOne({
      where: { id },
      relations: ['ventas'],
    });

    if (!proveedor) {
      throw new Error('Proveedor no encontrado');
    }

    return {
      id: proveedor.id,
      nombre: proveedor.nombre,
      telefono: proveedor.telefono,
      docIdentidad: proveedor.docIdentidad,
      tipoDoc: proveedor.tipoDoc,
      direccion: proveedor.direccion,
      correo: proveedor.correo,
      estado: proveedor.estado,
      fechaCreacion: proveedor.fechaCreacion,
      description: proveedor.description,
      tipoProveedor: proveedor.tipoProveedor,
      especialidad: proveedor.especialidad,
      totalVentas: proveedor.ventas?.length || 0,
    };
  }

  async buscarporid(id: number): Promise<Proveedor> {
    const proveedor = await this.repo_le.findOne({
      where: { id },
    });

    if (!proveedor) {
      throw new Error('Proveedor no encontrado');
    }
    return proveedor;
  }

  async create(proveedorData: RegistraProvedorDto) {
    const proveedor = this.repo_es.create(proveedorData);
    const existe = await this.repo_es.findOneBy({
      docIdentidad: proveedorData.docIdentidad,
    });
    if (existe) {
      throw new Error('Ya existe un proveedor con ese documento de identidad');
    }

    if (proveedorData.tipoDoc === tipoDocumento.DNI) {
      await this.reniecService.consultarDni(proveedorData.docIdentidad);
    } else {
      await this.reniecService.consultarRuc(proveedorData.docIdentidad);
    }
    proveedor.fechaCreacion = new Date();
    await this.repo_es.save(proveedor);
    return { mensaje: 'Proveedor creado exitosamente' };
  }

  async update(id: number, partial: Partial<RegistraProvedorDto>) {
    const proveedor = await this.repo_le.findOne({ where: { id: id } });

    if (!proveedor) throw new Error('Proveedor no encontrado');

    if (
      partial.tipoDoc === tipoDocumento.DNI &&
      partial.docIdentidad !== proveedor?.docIdentidad
    ) {
      if (!partial.docIdentidad) {
        throw new Error(
          'El documento de identidad es requerido para consultar DNI',
        );
      }
      await this.reniecService.consultarDni(partial.docIdentidad);
    } else if (
      partial.tipoDoc === tipoDocumento.RUC &&
      partial.docIdentidad !== proveedor?.docIdentidad
    ) {
      if (!partial.docIdentidad) {
        throw new Error(
          'El documento de identidad es requerido para consultar RUC',
        );
      }
      await this.reniecService.consultarRuc(partial.docIdentidad);
    }

    const result = await this.repo_es.update(id, partial);
    if (result.affected === 0)
      throw new Error('No se pudo actualizar el proveedor');
    return { mensaje: 'Proveedor actualizado exitosamente' };
  }

  async updateEstado(id: number, estado: string) {
    const proveedor = await this.repo_le.findOne({ where: { id: id } });
    if (!proveedor) throw new Error('Proveedor no encontrado');
    await this.repo_es.update(id, { estado: estado as estadoProveedor });
    return { mensaje: 'Estado del proveedor actualizado exitosamente' };
  }
}
