/* eslint-disable @typescript-eslint/no-unsafe-call */
import { Injectable } from '@nestjs/common';
import { Cliente } from './entity/cliente.entity';
import { InjectRepository } from '@nestjs/typeorm/dist/common/typeorm.decorators';
import { Repository } from 'typeorm';
import { RedisService } from '@/cache/redis.service';
import { ClienteListDto } from './dto/response.cliente.dto';
import { RegistrarClienteDto } from './dto/request.clienter.dto';
import { estadoCliente } from '@/common/enums/estados.enum';
import { ReniecService } from '@/reniec/reniec.service';
import { tipoDocumento } from '@/common/enums/tipos.enum';
import { HttpCustomException } from '@/common/exceptions/http-custom.exception';

@Injectable()
export class ClienteService {
  constructor(
    @InjectRepository(Cliente, 'write')
    private readonly repo_es: Repository<Cliente>,
    @InjectRepository(Cliente, 'read')
    private readonly repo_le: Repository<Cliente>,
    private readonly redisService: RedisService,
    private readonly reniecService: ReniecService,
  ) {}

  async findAll(): Promise<ClienteListDto[]> {
    const clientes = await this.repo_le.find();
    return clientes.map((cliente) => ({
      id: cliente.id,
      nombre: cliente.nombre,
      telefono: cliente.telefono,
      docIdentidad: cliente.docIdentidad,
      tipoDoc: cliente.tipoDoc,
      correo: cliente.correo,
      direccion: cliente.direccion,
      fechaRegistro: cliente.fechaRegistro,
      tipoCliente: cliente.tipoCliente,
      estado: cliente.estado,
    }));
  }

  async findById(id: number): Promise<ClienteListDto> {
    const cliente = await this.repo_le.findOne({ where: { id } });
    if (!cliente) {
      throw new Error('Cliente no encontrado');
    }
    return {
      id: cliente.id,
      nombre: cliente.nombre,
      telefono: cliente.telefono,
      docIdentidad: cliente.docIdentidad,
      tipoDoc: cliente.tipoDoc,
      correo: cliente.correo,
      direccion: cliente.direccion,
      fechaRegistro: cliente.fechaRegistro,
      tipoCliente: cliente.tipoCliente,
      estado: cliente.estado,
    };
  }

  async findByDocIdentidad(docIdentidad: string): Promise<Cliente> {
    const cliente = await this.repo_le.findOne({ where: { docIdentidad } });
    if (!cliente) {
      throw new HttpCustomException(404, 'Cliente no encontrado');
    }
    return cliente;
  }

  async findByIdentidadAndTipoDoc(
    docIdentidad: string,
    tipoDoc: tipoDocumento,
  ) {
    const cliente = await this.repo_le.findOne({
      where: { docIdentidad, tipoDoc },
    });
    if (!cliente) {
      throw new HttpCustomException(404, 'Cliente no encontrado');
    }
    return { nombre: cliente.nombre };
  }

  async createCliente(data: RegistrarClienteDto) {
    const existe = await this.repo_le.findOne({
      where: { docIdentidad: data.docIdentidad },
    });
    if (existe) {
      throw new Error('El cliente con este documento ya existe');
    }

    if (data.tipoDoc === tipoDocumento.DNI) {
      await this.reniecService.consultarDni(data.docIdentidad);
    } else if (data.tipoDoc === tipoDocumento.RUC) {
      await this.reniecService.consultarRuc(data.docIdentidad);
    } else {
      throw new Error('Tipo de documento no válido');
    }

    const cliente = this.repo_es.create({
      ...data,
      fechaRegistro: new Date(),
    });
    await this.repo_es.save(cliente);
    return {
      mensage: 'Cliente creado exitosamente',
    };
  }

  async updateCliente(id: number, data: Partial<RegistrarClienteDto>) {
    const cliente = await this.repo_es.findOne({ where: { id } });
    if (!cliente) {
      throw new Error('Cliente no encontrado');
    }

    if (data.docIdentidad && data.docIdentidad !== cliente.docIdentidad) {
      const existe = await this.repo_le.findOne({
        where: { docIdentidad: data.docIdentidad },
      });
      if (existe) {
        throw new Error('El cliente con este documento ya existe');
      }

      if (data.tipoDoc === tipoDocumento.DNI) {
        await this.reniecService.consultarDni(data.docIdentidad);
      } else if (data.tipoDoc === tipoDocumento.RUC) {
        await this.reniecService.consultarRuc(data.docIdentidad);
      } else {
        throw new Error('Tipo de documento no válido');
      }
    }

    const resultado = await this.repo_es.update(id, data);
    if (resultado.affected === 0) {
      throw new Error('No se pudo actualizar el cliente');
    }
    return { mensaje: 'Cliente actualizado exitosamente' };
  }

  async updateStatus(id: number, estado: string) {
    const cliente = await this.repo_es.findOne({ where: { id: id } });
    if (!cliente) {
      throw new Error('Cliente no encontrado');
    }
    const resultado = await this.repo_es.update(id, {
      estado: estado as estadoCliente,
    });
    if (resultado.affected === 0) {
      throw new Error('No se pudo actualizar el estado del cliente');
    }
    return { mensaje: 'Estado del cliente actualizado exitosamente' };
  }
}
