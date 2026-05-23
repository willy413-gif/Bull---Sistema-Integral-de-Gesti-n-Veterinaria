/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-argument */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Almacen } from './entity/almacen.entity';
import { Repository } from 'typeorm/repository/Repository';
import { RedisService } from '@/cache/redis.service';
import { allAlmacen, almacenProductosDto } from './dto/respuestasAlmacen.dto';
import { estadoAlmacen } from '@/common/enums/estados.enum';
import { HttpCustomException } from '@/common/exceptions/http-custom.exception';
import { crearAlmacen } from './dto/peticionesAlmacen.dto';

@Injectable()
export class AlmacenService {
  constructor(
    private readonly redisService: RedisService,
    @InjectRepository(Almacen, 'write')
    private readonly repo_le: Repository<Almacen>,
    @InjectRepository(Almacen, 'read')
    private readonly repo_es: Repository<Almacen>,
  ) {}

  async create(partial: Partial<crearAlmacen>) {
    const almacen = this.repo_le.create(partial);
    almacen.fechaRegistro = new Date();
    almacen.codigo = await this.generarCodigoAlmacen();
    const existe = await this.repo_es.findOneBy({ codigo: almacen.codigo });
    if (existe) throw new Error('El codigo del almacen ya existe');
    await this.repo_le.save(almacen);
    return { message: 'Almacen creado correctamente' };
  }

  async findByCodigo(codigo: string) {
    const almacen = await this.repo_es.findOneBy({ codigo: codigo });
    if (!almacen) throw new Error('Almacen no encontrado');
    return {
      id: almacen.id,
      fechaCreacion: almacen.fechaRegistro,
      codigo: almacen.codigo,
      estado: almacen.estado,
      direccion: almacen.direccion,
      productos: almacen.productos ?? [],
    };
  }

  async findAlmacenConProductos(id: number): Promise<almacenProductosDto> {
    const almacen = await this.repo_es.findOne({
      where: { id: id },
      relations: ['productos', 'productos.stock'],
    });
    if (!almacen) throw new Error('Almacen no encontrado');
    return {
      id: almacen.id,
      fechaCreacion: almacen.fechaRegistro,
      codigo: almacen.codigo,
      estado: almacen.estado,
      direccion: almacen.direccion,
      productos: almacen.productos.map((producto) => ({
        id: producto.id,
        nombre: producto.nombre,
        codigo: producto.codigo,
        fechaCreacion: producto.fechaCreacion,
        estado: producto.estado,
        tipo: producto.tipo,
        stockPresentacion: producto.stock.map((stock) => ({
          id: stock.id,
          presentacion: stock.presentacion,
          precioUnitario: stock.precioUnitario,
          stock: stock.stock,
          stockMinimo: stock.stockMinimo,
        })),
        Almacen: almacen.direccion,
        // add other properties required by ListarProductoDto if needed
      })),
    };
  }

  async findById(id: number) {
    const almacen = await this.repo_es.findOneBy({ id: id });
    if (!almacen) throw new Error('Almacen no encontrado');
    return almacen;
  }

  async findAll(): Promise<allAlmacen[]> {
    const almacenes = await this.repo_es.find({
      relations: ['productos'],
    });
    return almacenes.map((a) => ({
      id: a.id,
      codigo: a.codigo,
      estado: a.estado,
      direccion: a.direccion,
      fechaCreacion: a.fechaRegistro,
      productos: a.productos ? a.productos.length : 0,
    }));
  }

  async update(id: number, partial: Partial<crearAlmacen>) {
    const almacen = await this.repo_le.findOne({ where: { id: id } });
    if (!almacen) throw new Error('Almacen no encontrado');
    if (partial.codigo && partial.codigo !== almacen.codigo) {
      const existe = await this.repo_es.findOneBy({ codigo: partial.codigo });
      if (existe) throw new Error('El codigo del almacen ya existe');
    }
    await this.repo_le.update(id, partial);
    return { message: 'Almacen actualizado correctamente' };
  }

  async updateEstado(id: number, estado: string) {
    const almacen = await this.repo_le.findOne({ where: { id: id } });
    if (!almacen) throw new Error('Almacen no encontrado');
    await this.repo_le
      .update(id, {
        estado: estado as estadoAlmacen,
      })
      .catch((err) => {
        throw new HttpCustomException(500, err.message);
      });
    return { message: 'Estado actualizado correctamente' };
  }

  async generarCodigoAlmacen(): Promise<string> {
    const ultimoAlmacen = await this.repo_le.find({
      order: { id: 'DESC' },
      take: 1,
    });

    const siguienteId = ultimoAlmacen.length > 0 ? ultimoAlmacen[0].id + 1 : 1;
    const nuevoCodigo = `A${siguienteId.toString().padStart(2, '0')}`;

    return nuevoCodigo;
  }
}
