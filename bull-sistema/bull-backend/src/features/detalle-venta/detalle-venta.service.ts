import { BadRequestException, Injectable } from '@nestjs/common';
import { DetalleVenta } from './entity/detalleVenta.entity';
import { Repository } from 'typeorm/repository/Repository';
import { RedisService } from '@/cache/redis.service';
import { InjectRepository } from '@nestjs/typeorm/dist/common/typeorm.decorators';
import { ProductoService } from '../producto/producto.service';
import { ServicioService } from '../servicio/servicio.service';
import { agregarDettalleVentaDto } from './dto/peticones.detalleVenta.dto';
import { Venta } from '../venta/entity/venta.entity';
import {
  tipoVenta,
  tipoUnidadCompra,
  tipoPresentacion,
} from '@/common/enums/tipos.enum';
import { EntityManager } from 'typeorm/entity-manager/EntityManager';
import { HttpCustomException } from '@/common/exceptions/http-custom.exception';
import { estadoComprobante, estadoVenta } from '@/common/enums/estados.enum';
import { DetalleVentaListDto } from './dto/response.detalleVenta.dto';

@Injectable()
export class DetalleVentaService {
  constructor(
    @InjectRepository(DetalleVenta, 'read')
    private readonly repo_le: Repository<DetalleVenta>,
    @InjectRepository(DetalleVenta, 'write')
    private readonly repo_es: Repository<DetalleVenta>,
    private readonly redisService: RedisService,
    private readonly producto: ProductoService,
    private readonly servicio: ServicioService,
  ) {}

  async listarDetallesPorVenta(
    ventaId: number,
  ): Promise<DetalleVentaListDto[]> {
    const detalles = await this.repo_le.find({
      where: { venta: { id: ventaId } },
      relations: ['venta'],
    });

    if (!detalles || detalles.length === 0) {
      throw new BadRequestException(
        `La venta con ID ${ventaId} no existe o no tiene detalles`,
      );
    }

    const detallesListDto: DetalleVentaListDto[] = [];

    for (const detalle of detalles) {
      let nombreItem = 'Item no encontrado';

      if (detalle.item_tipo === tipoVenta.PRODUCTO) {
        try {
          const producto = await this.producto.findById(detalle.item_id);
          nombreItem = producto.nombre;
        } catch {
          nombreItem = `Producto ID: ${detalle.item_id} (No encontrado)`;
        }
      } else if (detalle.item_tipo === tipoVenta.SERVICIO) {
        try {
          const servicio = await this.servicio.findById(detalle.item_id);
          nombreItem = servicio.nombre;
        } catch {
          nombreItem = `Servicio ID: ${detalle.item_id} (No encontrado)`;
        }
      }

      // Crear el DTO de respuesta
      const detalleDto: DetalleVentaListDto = {
        id: detalle.id,
        ventaId: detalle.venta.id,
        item_id: detalle.item_id,
        item_tipo: detalle.item_tipo,
        unidad: detalle.unidad,
        cantidad: detalle.cantidad,
        precio_unidad: detalle.precio_unidad,
        descuento_monto: detalle.descuento_monto,
        subtotal_linea: detalle.subtotal_linea,
        igv_linea: detalle.igv_linea,
        estado: detalle.estado,
        nombreItem: nombreItem,
      };

      detallesListDto.push(detalleDto);
    }

    return detallesListDto;
  }

  async crearDetalleVenta(
    venta: Venta,
    detalles: agregarDettalleVentaDto[],
    manager: EntityManager,
  ) {
    const detallesCreados: DetalleVenta[] = [];
    for (const detalle of detalles) {
      await this.validarExistenciaItem(detalle.item_id, detalle.item_tipo);

      // Reducir stock si es producto
      if (detalle.item_tipo === tipoVenta.PRODUCTO) {
        try {
          // Mapear unidad a presentación
          const presentacion = this.mapearUnidadAPresentacion(detalle.unidad);

          await this.producto.reducirStock(
            detalle.item_id,
            presentacion,
            detalle.cantidad,
            manager,
          );
        } catch (error) {
          throw new BadRequestException(
            `No hay suficiente stock para el producto ID ${detalle.item_id}. Error: ${(error as Error).message || 'Error desconocido'}`,
          );
        }
      }

      // Crear el detalle de venta
      const nuevoDetalle = manager.create(DetalleVenta, {
        venta: venta,
        item_id: detalle.item_id,
        item_tipo: detalle.item_tipo,
        cantidad: detalle.cantidad,
        unidad: detalle.unidad,
        precio_unidad: detalle.precio_unidad,
        descuento_monto: detalle.descuento_monto,
        descuento_porcentaje: detalle.descuento_porcentaje,
        subtotal_linea: detalle.subtotal_linea,
        igv_linea: detalle.igv_linea,
        estado: estadoVenta.ATENDIDA,
      });

      detallesCreados.push(nuevoDetalle);
    }

    // Guardar todos los detalles
    const detallesGuardados = await manager.save(detallesCreados);

    // Contar productos y servicios
    const productos = detallesGuardados.filter(
      (d) => d.item_tipo === tipoVenta.PRODUCTO,
    ).length;

    const servicios = detallesGuardados.filter(
      (d) => d.item_tipo === tipoVenta.SERVICIO,
    ).length;

    // Calcular totales con conversión explícita a números
    const subtotalCalculado = detallesGuardados.reduce((acc, detalle) => {
      const valor = parseFloat(detalle.subtotal_linea.toString());
      return acc + valor;
    }, 0);

    const igvCalculado = detallesGuardados.reduce((acc, detalle) => {
      const valor = parseFloat(detalle.igv_linea.toString());
      return acc + valor;
    }, 0);

    const descuentoCalculado = detallesGuardados.reduce((acc, detalle) => {
      const valor = parseFloat((detalle.descuento_monto || 0).toString());
      return acc + valor;
    }, 0);

    const objDetalles = {
      productos,
      servicios,
      subtotal: subtotalCalculado,
      igvtotal: igvCalculado,
      descuentoTotal: descuentoCalculado,
    };
    console.log(`🔍 Totales calculados:`, objDetalles);

    return {
      objDetalles: objDetalles,
      detalles: detallesGuardados,
    };
  }

  async cancelarDetallesPorVenta(
    detalleId: number,
  ): Promise<{ mensaje: string }> {
    const existe = await this.repo_es.findOne({
      where: { id: detalleId },
      relations: ['venta'],
    });

    if (!existe) {
      throw new BadRequestException(
        `El detalle de venta con ID ${detalleId} no existe.`,
      );
    }

    if (existe.estado === estadoVenta.CANCELADA) {
      throw new BadRequestException(
        `El detalle de venta con ID ${detalleId} ya está cancelado.`,
      );
    }

    if (existe.venta.estado === estadoVenta.CANCELADA) {
      throw new BadRequestException(
        `No se puede cancelar el detalle de venta porque la venta con ID ${existe.venta.id} ya está cancelada.`,
      );
    }

    if (existe.venta.facturacion !== estadoComprobante.NO_EMITIDO) {
      throw new BadRequestException(
        `No se puede cancelar el detalle de venta porque la venta con ID ${existe.venta.id} ya está facturada.`,
      );
    }

    await this.repo_es.manager.transaction(async (manager) => {
      await manager.update(DetalleVenta, detalleId, {
        estado: estadoVenta.CANCELADA,
      });

      await manager.update(Venta, existe.venta.id, {
        subTotal: () => `subTotal - ${existe.subtotal_linea}`,
        igvTotal: () => `igvTotal - ${existe.igv_linea}`,
        descuentotal: () => `descuentotal - ${existe.descuento_monto || 0}`,
        precioTotal: () =>
          `precioTotal - (${existe.subtotal_linea} + ${existe.igv_linea})`,
      });

      if (existe.item_tipo === tipoVenta.PRODUCTO) {
        await this.producto.agregarStock(
          existe.item_id,
          this.mapearUnidadAPresentacion(existe.unidad),
          existe.cantidad,
          manager,
        );
      }

      const todosLosDetalles = await manager.find(DetalleVenta, {
        where: { venta: { id: existe.venta.id } },
      });

      const todosDetallesCancelados = todosLosDetalles.every(
        (detalle) =>
          detalle.id === detalleId || detalle.estado === estadoVenta.CANCELADA,
      );

      if (todosDetallesCancelados) {
        await manager.update(Venta, existe.venta.id, {
          estado: estadoVenta.CANCELADA,
        });
      }
    });

    return {
      mensaje: `Detalle de venta con ID ${detalleId} cancelado exitosamente.`,
    };
  }

  private mapearUnidadAPresentacion(
    unidad: tipoUnidadCompra,
  ): tipoPresentacion {
    switch (unidad) {
      case tipoUnidadCompra.UNIDAD:
        return tipoPresentacion.UNIDAD;
      case tipoUnidadCompra.CAJA:
        return tipoPresentacion.CAJA;
      case tipoUnidadCompra.BLISTER:
        return tipoPresentacion.BLISTER;
      default:
        throw new BadRequestException(
          `No se puede mapear la unidad ${unidad} a una presentación válida. Solo se permiten: UNIDAD, CAJA, BLISTER`,
        );
    }
  }

  private async validarExistenciaItem(
    itemId: number,
    tipoItem: tipoVenta,
  ): Promise<void> {
    try {
      if (tipoItem === tipoVenta.PRODUCTO) {
        await this.producto.findById(itemId);
      } else if (tipoItem === tipoVenta.SERVICIO) {
        await this.servicio.findById(itemId);
      } else {
        throw new HttpCustomException(
          400,
          `Tipo de item no válido: ${String(tipoItem)}`,
        );
      }
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error; // Re-lanzar errores de validación
      }
      // Si es un Error de "no encontrado", convertirlo a BadRequestException
      if (tipoItem === tipoVenta.PRODUCTO) {
        throw new BadRequestException(`El producto con ID ${itemId} no existe`);
      } else {
        throw new BadRequestException(`El servicio con ID ${itemId} no existe`);
      }
    }
  }
}
