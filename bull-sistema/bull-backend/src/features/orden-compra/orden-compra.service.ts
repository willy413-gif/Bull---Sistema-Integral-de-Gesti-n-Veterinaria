/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-unsafe-enum-comparison */
/* eslint-disable @typescript-eslint/no-unsafe-argument */
import { forwardRef, Inject, Injectable } from '@nestjs/common';
import { OrdenCompra } from './entity/ordenCompra.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm/repository/Repository';
import { RedisService } from '@/cache/redis.service';
import { HttpCustomException } from '@/common/exceptions/http-custom.exception';
import { DetalleCompraService } from '../detalle-compra/detalle-compra.service';
import {
  ActualizarCompraDto,
  CrearOrdenCompraDto,
} from './dto/peticones.ordenCompra.dto';
import {
  ListarOrdenCompraDto,
  OrdenCompraPdfDto,
} from './dto/response.ordenCompra.dto';
import { tipoCompra } from '@/common/enums/tipos.enum';
import {
  estadoDetalleCompra,
  estadoOrdenCompra,
} from '@/common/enums/estados.enum';
import { Producto } from '../producto/entity/producto.entity';
import { ServicioExterno } from '../servicio-externo/entity/serviciocExterno.entity';

@Injectable()
export class OrdenCompraService {
  constructor(
    @InjectRepository(OrdenCompra, 'read')
    private readonly repo_le: Repository<OrdenCompra>,
    @InjectRepository(OrdenCompra, 'write')
    private readonly repo_es: Repository<OrdenCompra>,
    private readonly redisService: RedisService,
    @Inject(forwardRef(() => DetalleCompraService))
    private readonly detalleCompraService: DetalleCompraService,
  ) {}

  async crearOrdenCompra(orden: CrearOrdenCompraDto) {
    const nuevaOrden = this.repo_es.create({
      ...orden,
      fechaCreacion: new Date(),
      costoTotal: 0,
      productos: 0,
      servicios: 0,
    });
    const ordenGuardada = await this.repo_es.save(nuevaOrden);
    if (!ordenGuardada) {
      throw new HttpCustomException(500, 'Error al crear la orden de compra');
    }
    const detalles = await this.detalleCompraService
      .crearDetalleCompra(ordenGuardada, orden.detalle)
      .catch(async () => {
        await this.repo_es.remove(ordenGuardada);
        throw new HttpCustomException(
          500,
          'Error al crear los detalles de la orden de compra',
        );
      });

    const ordenParaActualizar = await this.repo_es.findOne({
      where: { id: ordenGuardada.id },
    });

    if (!ordenParaActualizar) {
      throw new HttpCustomException(500, 'No se pudo recargar la orden');
    }

    ordenParaActualizar.productos = detalles.productos;
    ordenParaActualizar.servicios = detalles.servicios;

    await this.repo_es.save(ordenParaActualizar);
    return { menubarra: 'Orden de compra creada exitosamente' };
  }

  async obtenerOrdenesCompra(): Promise<ListarOrdenCompraDto[]> {
    const ordenes = await this.repo_le.find({
      order: { fechaCreacion: 'DESC' },
    });

    return ordenes.map((orden) => ({
      id: orden.id,
      codigo: orden.codigo,
      fechaCreacion: orden.fechaCreacion,
      productos: orden.productos,
      servicios: orden.servicios,
      presupuesto: orden.presupuesto,
      costoTotal: orden.costoTotal,
      fechaLimite: orden.fechaLimite,
      estado: orden.estado,
    }));
  }

  async obtenerOrdenPorId(id: number): Promise<OrdenCompra> {
    const orden = await this.repo_le.findOne({
      where: { id: id },
    });
    if (!orden) {
      throw new HttpCustomException(
        404,
        `Orden de compra con ID ${id} no encontrado`,
      );
    }
    return orden;
  }

  async actualizarOrdenCompra(ordenId: number, partial: ActualizarCompraDto) {
    const orden = await this.repo_es.findOne({ where: { id: ordenId } });
    if (!orden) {
      throw new HttpCustomException(
        404,
        `Orden de compra con ID ${ordenId} no encontrado`,
      );
    }
    if (orden.estado !== estadoOrdenCompra.PENDIENTE) {
      throw new HttpCustomException(
        400,
        'Solo se pueden actualizar órdenes en estado PENDIENTE',
      );
    }

    const resultado = await this.repo_es.update(ordenId, {
      fechaLimite: partial.fechaLimite,
      presupuesto: partial.presupuesto,
    });

    if (resultado.affected === 0) {
      throw new HttpCustomException(
        500,
        'Error al actualizar la orden de compra',
      );
    }
    return { mensaje: 'Orden de compra actualizada exitosamente' };
  }

  async actualizareliminacionContadoresOrden(
    ordenId: number,
    tipoItem: string,
  ): Promise<void> {
    const orden = await this.repo_es.findOne({
      where: { id: ordenId },
    });
    if (!orden) {
      throw new HttpCustomException(
        404,
        `Orden de compra con ID ${ordenId} no encontrado`,
      );
    }
    let resultado: any;
    if (tipoItem === tipoCompra.PRODUCTO && orden.productos > 0) {
      resultado = await this.repo_es.update(ordenId, {
        productos: orden.productos - 1,
      });
    } else if (tipoItem === tipoCompra.SERVICIO && orden.servicios > 0) {
      resultado = await this.repo_es.update(ordenId, {
        servicios: orden.servicios - 1,
      });
    }
    if (resultado && resultado.affected === 0) {
      throw new HttpCustomException(
        500,
        'Error al actualizar la orden de compra',
      );
    }
  }

  async presupuestoDisponible(ordenId: number) {
    const orden = await this.repo_le.findOne({ where: { id: ordenId } });
    if (!orden) {
      throw new HttpCustomException(
        404,
        `Orden de compra con ID ${ordenId} no encontrado`,
      );
    }

    const totalGastado =
      await this.detalleCompraService.obtenerDetallesConItems(ordenId);
    const presupuesto = parseFloat(String(orden.presupuesto));
    const gastado = parseFloat(
      String(
        totalGastado.reduce(
          (acc, detalle) => acc + parseFloat(String(detalle.costo_total)),
          0,
        ),
      ),
    );
    const disponible = presupuesto - gastado;

    return { disponible: disponible >= 0 ? disponible : 0 };
  }

  async cancelarOrdenCompra(ordenId: number) {
    const orden = await this.repo_es.findOne({ where: { id: ordenId } });
    if (!orden) {
      throw new HttpCustomException(
        404,
        `Orden de compra con ID ${ordenId} no encontrado`,
      );
    }

    if (orden.estado !== estadoOrdenCompra.PENDIENTE) {
      throw new HttpCustomException(
        400,
        'La orden de compra ya está cancelada o completada',
      );
    }

    const detalles =
      await this.detalleCompraService.obtenerDetallesConItems(ordenId);

    for (const detalle of detalles) {
      await this.detalleCompraService.cancelarDetalle(detalle.id);
    }

    const resultado = await this.repo_es.update(
      { id: ordenId },
      { estado: estadoOrdenCompra.CANCELADA },
    );

    if (resultado.affected === 0) {
      throw new HttpCustomException(
        500,
        'Error al cancelar la orden de compra',
      );
    }

    return { mensaje: 'Orden de compra cancelada exitosamente' };
  }

  async completarOrdenCompra(ordenId: number) {
    const orden = await this.repo_es.findOne({ where: { id: ordenId } });
    if (!orden) {
      throw new HttpCustomException(
        404,
        `Orden de compra con ID ${ordenId} no encontrado`,
      );
    }

    if (orden.estado !== estadoOrdenCompra.PENDIENTE) {
      throw new HttpCustomException(
        400,
        'La orden de compra ya está cancelada o completada',
      );
    }

    const detalles =
      await this.detalleCompraService.obtenerDetallesConItems(ordenId);

    const exiteDetalleProcesado = detalles.some(
      (detalle) => detalle.estado === estadoDetalleCompra.COMPLETADA,
    );

    if (!exiteDetalleProcesado) {
      throw new HttpCustomException(
        400,
        'No se puede completar la orden sin detalles procesados',
      );
    }

    for (const detalle of detalles) {
      if (detalle.estado !== estadoDetalleCompra.COMPLETADA) {
        await this.detalleCompraService.cancelarDetalle(detalle.id);
      }
    }

    const resultado = await this.repo_es.update(
      { id: ordenId },
      { estado: estadoOrdenCompra.COMPLETADA },
    );

    if (resultado.affected === 0) {
      throw new HttpCustomException(
        500,
        'Error al completar la orden de compra',
      );
    }

    return { mensaje: 'Orden de compra completada exitosamente' };
  }

  async findAllPdf(id: number): Promise<OrdenCompraPdfDto> {
    const ordenCompra = await this.repo_le.findOne({
      where: { id },
      relations: ['detalle', 'detalle.encargado', 'detalle.proveedor'],
    });

    if (!ordenCompra) {
      throw new HttpCustomException(
        404,
        `Orden de compra con ID ${id} no encontrada`,
      );
    }

    const detallesConItems = await Promise.all(
      ordenCompra.detalle.map(async (detalle) => {
        let nombreItem = 'Item no encontrado';
        let descripcionItem = '';

        if (detalle.item_tipo === tipoCompra.PRODUCTO) {
          const producto = await this.repo_le.manager.findOne(Producto, {
            where: { id: detalle.item_id },
          });
          if (producto) {
            nombreItem = producto.nombre;
          }
        } else if (detalle.item_tipo === tipoCompra.SERVICIO) {
          const servicio = await this.repo_le.manager.findOne(ServicioExterno, {
            where: { id: detalle.item_id },
          });
          if (servicio) {
            nombreItem = servicio.nombre;
            descripcionItem = servicio.descripcion || '';
          }
        }

        return {
          id: detalle.id,
          item_id: detalle.item_id,
          item_tipo: detalle.item_tipo,
          unidad: detalle.unidad,
          cantidad: detalle.cantidad,
          costo_unidad: detalle.costo_unidad,
          costo_total: detalle.costo_total,
          estado: detalle.estado,
          nombreItem,
          descripcionItem,
          encargadoNombre: detalle.encargado
            ? `${detalle.encargado.nombre} ${detalle.encargado.apellido}`
            : undefined,
          proveedorNombre: detalle.proveedor?.nombre || undefined,
        };
      }),
    );

    return {
      id: ordenCompra.id,
      codigo: ordenCompra.codigo,
      fechaCreacion: ordenCompra.fechaCreacion,
      fechaLimite: ordenCompra.fechaLimite,
      productos: ordenCompra.productos,
      servicios: ordenCompra.servicios,
      presupuesto: ordenCompra.presupuesto,
      costoTotal: ordenCompra.costoTotal,
      estado: ordenCompra.estado,
      detalles: detallesConItems,
    };
  }

  async findMePdf(id: number, idUser: number): Promise<OrdenCompraPdfDto> {
    const ordenCompra = await this.repo_le
      .createQueryBuilder('ordenCompra')
      .leftJoinAndSelect('ordenCompra.detalle', 'detalle')
      .leftJoinAndSelect('detalle.encargado', 'detalleEncargado')
      .leftJoinAndSelect('detalleEncargado.usuario', 'usuario')
      .leftJoinAndSelect('detalle.proveedor', 'proveedor')
      .where('ordenCompra.id = :id', { id })
      .getOne();

    if (!ordenCompra) {
      throw new HttpCustomException(
        404,
        `Orden de compra con ID ${id} no encontrada`,
      );
    }

    const tieneAcceso = ordenCompra.detalle.some(
      (detalle) => detalle.encargado?.usuario?.id === idUser,
    );

    if (!tieneAcceso) {
      throw new HttpCustomException(
        404,
        'No tienes ningún detalle asignado en esta orden de compra. Solicita que te asignen un detalle o asígnate uno para poder acceder',
      );
    }

    // Filtrar solo los detalles asignados al usuario
    const detallesDelUsuario = ordenCompra.detalle.filter(
      (detalle) => detalle.encargado?.usuario?.id === idUser,
    );

    const detallesConItems = await Promise.all(
      detallesDelUsuario.map(async (detalle) => {
        let nombreItem = 'Item no encontrado';
        let descripcionItem = '';

        if (detalle.item_tipo === tipoCompra.PRODUCTO) {
          const producto = await this.repo_le.manager.findOne(Producto, {
            where: { id: detalle.item_id },
          });
          if (producto) {
            nombreItem = producto.nombre;
          }
        } else if (detalle.item_tipo === tipoCompra.SERVICIO) {
          const servicio = await this.repo_le.manager.findOne(ServicioExterno, {
            where: { id: detalle.item_id },
          });
          if (servicio) {
            nombreItem = servicio.nombre;
            descripcionItem = servicio.descripcion || '';
          }
        }

        return {
          id: detalle.id,
          item_id: detalle.item_id,
          item_tipo: detalle.item_tipo,
          unidad: detalle.unidad,
          cantidad: detalle.cantidad,
          costo_unidad: detalle.costo_unidad,
          costo_total: detalle.costo_total,
          estado: detalle.estado,
          nombreItem,
          descripcionItem,
          encargadoNombre: detalle.encargado
            ? `${detalle.encargado.nombre} ${detalle.encargado.apellido}`
            : undefined,
          proveedorNombre: detalle.proveedor?.nombre || undefined,
        };
      }),
    );

    return {
      id: ordenCompra.id,
      codigo: ordenCompra.codigo,
      fechaCreacion: ordenCompra.fechaCreacion,
      fechaLimite: ordenCompra.fechaLimite,
      productos: ordenCompra.productos,
      servicios: ordenCompra.servicios,
      presupuesto: ordenCompra.presupuesto,
      costoTotal: ordenCompra.costoTotal,
      estado: ordenCompra.estado,
      detalles: detallesConItems,
    };
  }
}
