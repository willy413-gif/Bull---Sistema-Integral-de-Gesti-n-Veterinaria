/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-unsafe-argument */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import { Injectable } from '@nestjs/common';
import { Producto } from './entity/producto.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm/repository/Repository';
import { RedisService } from '@/cache/redis.service';
import { ListarProductoDto } from './dto/response.productos.dto';
import { RegistrarProductoDto } from './dto/request.producto.dto';
import { AlmacenService } from '../almacen/almacen.service';
import { Stock } from '@/features/stok-producto/entity/stock.entity';
import { estadoAlmacen, estadoProducto } from '@/common/enums/estados.enum';
import { EntityManager } from 'typeorm';
import { HttpCustomException } from '@/common/exceptions/http-custom.exception';
import { tipoPresentacion } from '@/common/enums/tipos.enum';
import { Almacen } from '../almacen/entity/almacen.entity';

@Injectable()
export class ProductoService {
  constructor(
    @InjectRepository(Producto, 'write')
    private readonly repo_es: Repository<Producto>,
    @InjectRepository(Producto, 'read')
    private readonly repo_le: Repository<Producto>,
    @InjectRepository(Stock, 'write')
    private readonly stockRepo_es: Repository<Stock>,
    @InjectRepository(Stock, 'read')
    private readonly stockRepo_le: Repository<Stock>,
    private readonly redisService: RedisService,
    private readonly almacenService: AlmacenService,
  ) {}

  async listarProducto(): Promise<ListarProductoDto[]> {
    const productos = await this.repo_le.find({
      relations: ['almacen'],
    });
    return productos.map((producto) => ({
      id: producto.id,
      nombre: producto.nombre,
      codigo: producto.codigo,
      fechaCreacion: producto.fechaCreacion,
      estado: producto.estado,
      tipo: producto.tipo,
      stockPresentacion: producto.stock,
      Almacen: producto.almacen.codigo,
    }));
  }

  async findById(id: number): Promise<ListarProductoDto> {
    const producto = await this.repo_le.findOne({
      where: { id: id },
      relations: ['almacen'],
    });
    if (!producto) throw new Error('Producto no encontrado');
    return {
      id: producto.id,
      nombre: producto.nombre,
      codigo: producto.codigo,
      fechaCreacion: producto.fechaCreacion,
      estado: producto.estado,
      tipo: producto.tipo,
      stockPresentacion: producto.stock,
      Almacen: producto.almacen.codigo,
    };
  }

  async findByCodigo(codigo: string): Promise<ListarProductoDto> {
    const producto = await this.repo_le.findOne({
      where: { codigo: codigo },
      relations: ['Almacen'],
    });
    if (!producto) throw new Error('Producto no encontrado');
    return {
      id: producto.id,
      nombre: producto.nombre,
      codigo: producto.codigo,
      fechaCreacion: producto.fechaCreacion,
      estado: producto.estado,
      tipo: producto.tipo,
      stockPresentacion: producto.stock,
      Almacen: producto.almacen.codigo,
    };
  }

  async createProducto(productoData: RegistrarProductoDto) {
    const almacen = await this.almacenService.findByCodigo(
      productoData.almacen,
    );

    if (!almacen) {
      throw new HttpCustomException(404, 'Almacén no encontrado');
    }

    if (almacen.estado === estadoAlmacen.LLENO) {
      throw new HttpCustomException(
        400,
        'No se puede agregar productos a un almacén lleno',
      );
    }

    return await this.repo_es.manager.transaction(
      async (manager: EntityManager) => {
        const productoToCreate = {
          ...productoData,
          codigo: await this.generarCodigoProducto(),
          almacen: { id: almacen.id },
          fechaCreacion: new Date(),
        };

        await manager.update(Almacen, almacen.id, {
          estado: estadoAlmacen.PARCIAL,
        });

        const productoRepo = manager.getRepository(Producto);
        const stockRepo = manager.getRepository(Stock);

        const productoGuardado = await productoRepo.save(productoToCreate);

        // Crear todos los registros de stock
        const stockPromises = productoData.stockPresentacion.map(
          async (stockData) => {
            const stockInicial = stockRepo.create({
              producto: productoGuardado,
              presentacion: stockData.presentacion,
              precioUnitario: stockData.precioUnitario,
              stock: stockData.stock,
              stockMinimo: stockData.stockMinimo,
            });
            return await stockRepo.save(stockInicial);
          },
        );

        await Promise.all(stockPromises);

        return {
          mensaje: 'Producto registrado exitosamente con stock personalizado',
        };
      },
    );
  }

  async updateProducto(
    id: number,
    productoData: Partial<RegistrarProductoDto>,
  ) {
    return await this.repo_es.manager.transaction(
      async (manager: EntityManager) => {
        const productoRepo = manager.getRepository(Producto);
        const stockRepo = manager.getRepository(Stock);

        const producto = await productoRepo.findOne({ where: { id } });
        if (!producto) throw new Error('Producto no encontrado');

        if (productoData.codigo && productoData.codigo !== producto.codigo) {
          const existe = await productoRepo.findOne({
            where: { codigo: productoData.codigo },
          });
          if (existe) throw new Error('El código ya está en uso');
        }

        const { stockPresentacion, almacen, ...otherData } = productoData;
        const updateData: any = { ...otherData };

        if (productoData.almacen) {
          const almacennew = await this.almacenService.findByCodigo(
            productoData.almacen,
          );
          updateData.almacen = almacennew.id;
        }

        if (stockPresentacion) {
          const stockPromises = stockPresentacion.map(async (stockData) => {
            const stockExistente = await stockRepo.findOne({
              where: {
                producto: { id: id },
                presentacion: stockData.presentacion,
              },
            });

            if (stockExistente) {
              return await stockRepo.update(stockExistente.id, {
                precioUnitario: stockData.precioUnitario,
                stock: stockData.stock,
                stockMinimo: stockData.stockMinimo,
              });
            } else {
              const nuevoStock = stockRepo.create({
                producto: { id: id } as Producto,
                presentacion: stockData.presentacion,
                precioUnitario: stockData.precioUnitario,
                stock: stockData.stock,
                stockMinimo: stockData.stockMinimo,
              });
              return await stockRepo.save(nuevoStock);
            }
          });

          await Promise.all(stockPromises);
        }

        const updateResult = await productoRepo.update(id, updateData);

        if (updateResult.affected === 0) {
          throw new Error('Error al actualizar el producto');
        }

        return { mensaje: 'Producto actualizado exitosamente' };
      },
    );
  }

  async updateStatus(id: number, estado: string) {
    const producto = await this.repo_le.findOne({ where: { id } });
    if (!producto) throw new Error('Producto no encontrado');

    const updateResult = await this.repo_es.update(id, {
      estado: estado as estadoProducto,
    });

    if (updateResult.affected === 0) {
      throw new Error('Error al actualizar el estado del producto');
    }
    return { mensaje: 'Estado del producto actualizado exitosamente' };
  }

  async agregarStock(
    productoId: number,
    presentacion: tipoPresentacion,
    cantidad: number,
    manager?: EntityManager,
  ): Promise<void> {
    const stockRepo = manager
      ? manager.getRepository(Stock)
      : this.stockRepo_es;

    // Buscar el stock específico del producto y presentación
    const stock = await stockRepo.findOne({
      where: {
        producto: { id: productoId },
        presentacion: presentacion,
      },
      relations: ['producto'],
    });

    if (!stock) {
      throw new HttpCustomException(
        404,
        `Stock no encontrado para el producto ID ${productoId} con presentación ${presentacion}`,
      );
    }

    // Actualizar la cantidad de stock
    await stockRepo.update(stock.id, {
      stock: stock.stock + cantidad,
    });
  }

  async reducirStock(
    productoId: number,
    presentacion: tipoPresentacion,
    cantidad: number,
    manager?: EntityManager,
  ): Promise<void> {
    const stockRepo = manager
      ? manager.getRepository(Stock)
      : this.stockRepo_es;

    // Buscar el stock específico del producto y presentación
    const stock = await stockRepo.findOne({
      where: {
        producto: { id: productoId },
        presentacion: presentacion,
      },
      relations: ['producto'],
    });

    if (!stock) {
      throw new HttpCustomException(
        404,
        `Stock no encontrado para el producto ID ${productoId} con presentación ${presentacion}`,
      );
    }

    // Verificar stock suficiente
    if (stock.stock < cantidad) {
      throw new HttpCustomException(
        400,
        `Stock insuficiente para ${stock.producto.nombre} (${presentacion}). Stock actual: ${stock.stock}, cantidad solicitada: ${cantidad}`,
      );
    }

    // Reducir la cantidad de stock
    await stockRepo.update(stock.id, {
      stock: stock.stock - cantidad,
    });
  }

  async generarCodigoProducto(): Promise<string> {
    const ultimoProducto = await this.repo_le.find({
      order: { id: 'DESC' },
      take: 1,
    });

    const siguienteId =
      ultimoProducto.length > 0 ? ultimoProducto[0].id + 1 : 1;
    const nuevoCodigo = `P${siguienteId.toString().padStart(3, '0')}`;

    return nuevoCodigo;
  }
}
