/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unnecessary-type-assertion */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import {
  Injectable,
  BadRequestException,
  NotFoundException,
  Inject,
  forwardRef,
} from '@nestjs/common';
import { DetalleCompra } from './entity/detalleCompra.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm/repository/Repository';
import { RedisService } from '@/cache/redis.service';
import { OrdenCompra } from '../orden-compra/entity/ordenCompra.entity';
import { ProductoService } from '../producto/producto.service';
import {
  tipoCompra,
  tipoPresentacion,
  tipoUnidadCompra,
} from '@/common/enums/tipos.enum';
import { ServicioExternoService } from '../servicio-externo/servicio-externo.service';
import {
  AgregarDetalleAOrdenDto,
  ProcesarDetalleCompraDto,
} from './dto/peticones.detalleCompra.dto';
import {
  ListarDetalleCompraDto,
  ResponseOrdenCompraDto,
} from './dto/response.detalleCompra.dto';
import { OrdenCompraService } from '../orden-compra/orden-compra.service';
import { EmployeeService } from '../employee/employee.service';
import { ProveedorService } from '../proveedor/proveedor.service';
import { estadoDetalleCompra } from '@/common/enums/estados.enum';
import { HttpCustomException } from '@/common/exceptions/http-custom.exception';

@Injectable()
export class DetalleCompraService {
  constructor(
    @InjectRepository(DetalleCompra, 'read')
    private readonly repo_le: Repository<DetalleCompra>,
    @InjectRepository(DetalleCompra, 'write')
    private readonly repo_es: Repository<DetalleCompra>,
    private readonly redisService: RedisService,
    private readonly producto: ProductoService,
    private readonly servicioExterno: ServicioExternoService,
    @Inject(forwardRef(() => OrdenCompraService))
    private readonly ordenCompra: OrdenCompraService,
    private readonly empleadoService: EmployeeService,
    private readonly proveedorService: ProveedorService,
  ) {}

  async crearDetalleCompra(
    orden: OrdenCompra,
    compras: AgregarDetalleAOrdenDto[],
  ): Promise<ResponseOrdenCompraDto> {
    const detalles: DetalleCompra[] = [];
    for (const compra of compras) {
      await this.validarExistenciaItem(compra.item_id, compra.item_tipo);
      const detalle = this.repo_es.create({
        orden: orden as OrdenCompra,
        ...compra,
      });
      detalles.push(detalle);
    }
    const savedDetalles = await this.repo_es.save(detalles);
    const servicios = savedDetalles.filter(
      (d) => d.item_tipo === tipoCompra.SERVICIO,
    ).length;
    const productos = savedDetalles.filter(
      (d) => d.item_tipo === tipoCompra.PRODUCTO,
    ).length;
    return {
      productos: productos,
      servicios: servicios,
    };
  }

  async obtenerDetallesConItems(
    ordenId: number,
  ): Promise<ListarDetalleCompraDto[]> {
    const detalles = await this.repo_le.find({
      where: { orden: { id: ordenId } },
      relations: ['proveedor', 'encargado', 'orden'],
    });

    for (const detalle of detalles) {
      try {
        if (detalle.item_tipo === tipoCompra.PRODUCTO) {
          const producto = await this.producto.findById(detalle.item_id);
          detalle.producto = producto as any;
        } else if (detalle.item_tipo === tipoCompra.SERVICIO) {
          const servicio = await this.servicioExterno.findById(detalle.item_id);
          detalle.servicioExterno = servicio as any;
        }
      } catch {
        throw new BadRequestException(
          `El item ${detalle.item_tipo} con ID ${detalle.item_id} no existe`,
        );
      }
    }

    return detalles.map((detalle) => {
      return {
        id: detalle.id,
        orden: detalle.orden.id,
        item_id: detalle.item_id,
        item_tipo: detalle.item_tipo,
        nombre_item: detalle.producto
          ? detalle.producto.nombre
          : detalle.servicioExterno
            ? detalle.servicioExterno.nombre
            : 'Item no encontrado',
        unidad: detalle.unidad,
        cantidad: detalle.cantidad,
        costo_unidad: detalle.costo_unidad,
        costo_total: detalle.costo_total,
        encargado: detalle.encargado
          ? `${detalle.encargado.nombre} ${detalle.encargado.apellido}`
          : null,
        proveedor: detalle.proveedor?.nombre || null,
        estado: detalle.estado,
      };
    });
  }

  async obtenerDetallesAndAsignadas(
    ordenId: number,
    userId: number,
  ): Promise<ListarDetalleCompraDto[]> {
    const detalles = await this.repo_le.find({
      where: [
        { orden: { id: ordenId }, encargado: { usuario: { id: userId } } },
      ],
      relations: ['proveedor', 'encargado', 'encargado.usuario', 'orden'],
    });

    // Cargamos cada item según su tipo
    for (const detalle of detalles) {
      try {
        if (detalle.item_tipo === tipoCompra.PRODUCTO) {
          const producto = await this.producto.findById(detalle.item_id);
          detalle.producto = producto as any;
        } else if (detalle.item_tipo === tipoCompra.SERVICIO) {
          const servicio = await this.servicioExterno.findById(detalle.item_id);
          detalle.servicioExterno = servicio as any;
        }
      } catch {
        throw new BadRequestException(
          `El item ${detalle.item_tipo} con ID ${detalle.item_id} no existe`,
        );
      }
    }

    return detalles.map((detalle) => {
      return {
        id: detalle.id,
        orden: detalle.orden.id,
        item_id: detalle.item_id,
        item_tipo: detalle.item_tipo,
        nombre_item: detalle.producto
          ? detalle.producto.nombre
          : detalle.servicioExterno
            ? detalle.servicioExterno.nombre
            : 'Item no encontrado',
        unidad: detalle.unidad,
        cantidad: detalle.cantidad,
        costo_unidad: detalle.costo_unidad,
        costo_total: detalle.costo_total,
        encargado: detalle.encargado
          ? `${detalle.encargado.nombre} ${detalle.encargado.apellido}`
          : null,
        proveedor: detalle.proveedor?.nombre || null,
        estado: detalle.estado,
      };
    });
  }

  async eliminarDetalleCompra(id: number) {
    const detalle = await this.repo_es.findOne({
      where: { id: id },
      relations: ['orden'],
    });
    if (!detalle) {
      throw new NotFoundException(
        `Detalle de compra con ID ${id} no encontrado`,
      );
    }

    await this.ordenCompra.actualizareliminacionContadoresOrden(
      detalle.orden.id,
      detalle.item_tipo,
    );

    await this.repo_es.remove(detalle);
    return {
      message: `Detalle de compra con ID ${id} eliminado exitosamente`,
    };
  }

  async exitenciaDetallePorId(
    ordenId: number,
    itemId: number,
    itemTipo: tipoCompra,
  ) {
    const existe = await this.repo_es.findOne({
      where: {
        orden: { id: ordenId },
        item_id: itemId,
        item_tipo: itemTipo,
      },
      relations: ['orden'],
    });
    if (existe) {
      throw new BadRequestException(
        `El item con ID ${itemId} ya está agregado a la orden de compra`,
      );
    }
  }

  async AsignarEncargadoDetalleCompra(id: number, encargadoId: number) {
    const detalle = await this.repo_es.findOne({ where: { id: id } });
    if (!detalle) {
      throw new NotFoundException(
        `Detalle de compra con ID ${id} no encontrado`,
      );
    }
    const encargado = await this.empleadoService.BuscarPorUser(encargadoId);
    detalle.encargado = encargado;
    detalle.estado = estadoDetalleCompra.ASIGNADA;
    const resultado = await this.repo_es.update(detalle.id, detalle);
    if (!resultado) {
      throw new BadRequestException(
        `No se pudo asignar el encargado con ID ${encargadoId} al detalle de compra con ID ${id}`,
      );
    }
    return {
      message: `Encargado con ID ${encargadoId} asignado al detalle de compra con ID ${id} exitosamente`,
    };
  }

  async desasignarDetalleCompra(id: number) {
    const detalle = await this.repo_es.findOne({
      where: { id: id, estado: estadoDetalleCompra.ASIGNADA },
    });

    if (!detalle) {
      throw new NotFoundException(
        `Detalle de compra con ID ${id} no encontrado o no está asignado`,
      );
    }

    const resultado = await this.repo_es.update(detalle.id, {
      encargado: null as any,
      estado: estadoDetalleCompra.NO_ASIGNADA,
    });

    if (!resultado) {
      throw new BadRequestException(
        `No se pudo desasignar el detalle de compra con ID ${id}`,
      );
    }

    return {
      message: `Detalle de compra con ID ${id} desasignado exitosamente`,
    };
  }

  async procesarDetalleCompra(id: number, dto: ProcesarDetalleCompraDto) {
    return await this.repo_es.manager.transaction(async (manager) => {
      try {
        // 1. Obtener el detalle actual USANDO EL MANAGER
        const detalle = await manager.findOne(DetalleCompra, {
          where: { id: id, estado: estadoDetalleCompra.ASIGNADA },
          relations: ['orden'],
        });

        if (!detalle) {
          throw new NotFoundException(
            `Detalle de compra con ID ${id} no encontrado`,
          );
        }

        // Validar presupuesto
        await this.validarPresupuesto(detalle.orden.id, dto.costo_total, id);

        // 2. Preparar datos de actualización
        const updateData: Partial<DetalleCompra> = {
          costo_unidad: dto.costo_unidad,
          costo_total: dto.costo_total,
          estado: estadoDetalleCompra.COMPLETADA,
        };

        if (dto.proveedorId) {
          const proveedor = await this.proveedorService.buscarporid(
            dto.proveedorId,
          );
          updateData.proveedor = proveedor;
        }

        // 3. Actualizar el detalle ANTES de manejar el stock
        await manager.update(DetalleCompra, id, updateData);

        // 4. Manejar stock solo para productos
        if (detalle.item_tipo === tipoCompra.PRODUCTO) {
          // Convertir tipoUnidadCompra a tipoPresentacion
          const presentacion = this.mapearUnidadAPresentacion(detalle.unidad);
          try {
            await this.producto.agregarStock(
              detalle.item_id,
              presentacion,
              detalle.cantidad,
              manager,
            );
            console.log(`✅ Stock agregado exitosamente`);
          } catch (error) {
            console.error(`❌ Error al agregar stock:`, error);
            throw error;
          }
        }

        return {
          message: `Detalle de compra con ID ${id} procesado exitosamente`,
        };
      } catch (error) {
        throw new BadRequestException(
          `Error al procesar el detalle de compra: ${error.message}`,
        );
      }
    });
  }

  async actualizarDetalle(id: number, dto: Partial<AgregarDetalleAOrdenDto>) {
    const detalle = await this.repo_es.findOne({ where: { id: id } });
    if (!detalle) {
      throw new NotFoundException(
        `Detalle de compra con ID ${id} no encontrado`,
      );
    }
    if (dto.cantidad) {
      detalle.cantidad = dto.cantidad;
    }
    if (dto.unidad) {
      detalle.unidad = dto.unidad;
    }
    const resultado = await this.repo_es.update(detalle.id, detalle);
    if (!resultado) {
      throw new BadRequestException(
        `No se pudo actualizar el detalle de compra con ID ${id}`,
      );
    }
    return {
      message: `Detalle de compra con ID ${id} actualizado exitosamente`,
    };
  }

  async cancelarDetalle(id: number) {
    return await this.repo_es.manager.transaction(async (manager) => {
      try {
        // 1. Obtener el detalle actual USANDO EL MANAGER
        const detalle = await manager.findOne(DetalleCompra, {
          where: { id: id },
        });

        if (!detalle) {
          throw new NotFoundException(
            `Detalle de compra con ID ${id} no encontrado`,
          );
        }

        await manager.update(DetalleCompra, id, {
          estado: estadoDetalleCompra.CANCELADA,
        });

        // 4. Manejar stock solo para productos Y si estaba completado
        if (
          detalle.item_tipo === tipoCompra.PRODUCTO &&
          detalle.estado === estadoDetalleCompra.COMPLETADA
        ) {
          const presentacion = this.mapearUnidadAPresentacion(detalle.unidad);
          try {
            await this.producto.reducirStock(
              detalle.item_id,
              presentacion,
              detalle.cantidad,
              manager,
            );
            console.log(`✅ Stock reducido exitosamente`);
          } catch (error) {
            console.error(`❌ Error al reducir stock:`, error);
            throw error;
          }
        }

        return {
          message: `Detalle de compra con ID ${id} cancelado exitosamente`,
        };
      } catch (error) {
        throw new BadRequestException(
          `Error al cancelar el detalle de compra: ${error.message}`,
        );
      }
    });
  }

  private async validarExistenciaItem(
    itemId: number,
    tipoItem: tipoCompra,
  ): Promise<void> {
    try {
      if (tipoItem === tipoCompra.PRODUCTO) {
        await this.producto.findById(itemId);
      } else if (tipoItem === tipoCompra.SERVICIO) {
        await this.servicioExterno.findById(itemId);
      } else {
        throw new BadRequestException(
          `Tipo de item no válido: ${String(tipoItem)}`,
        );
      }
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error; // Re-lanzar errores de validación
      }
      // Si es un Error de "no encontrado", convertirlo a BadRequestException
      if (tipoItem === tipoCompra.PRODUCTO) {
        throw new BadRequestException(`El producto con ID ${itemId} no existe`);
      } else {
        throw new BadRequestException(`El servicio con ID ${itemId} no existe`);
      }
    }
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
          `No se puede mapear la unidad ${unidad} a una presentación de producto válida. Solo se permiten: UNIDAD, CAJA, BLISTER`,
        );
    }
  }

  private async validarPresupuesto(
    ordenId: number,
    nuevoCosto: number,
    detalleId?: number,
  ) {
    const detalles = await this.repo_le.find({
      where: { orden: { id: ordenId } },
      relations: ['orden'],
    });

    if (detalles.length === 0) {
      throw new NotFoundException(
        `No se encontraron detalles para la orden con ID ${ordenId}`,
      );
    }

    // Calcular gastado excluyendo el detalle actual
    let totalGastado = 0;
    for (const detalle of detalles) {
      if (detalle.id !== detalleId && detalle.costo_total) {
        // CONVERTIR A NÚMERO!
        const costoNumerico = parseFloat(String(detalle.costo_total));
        totalGastado += costoNumerico;
      }
    }

    // CONVERTIR TODO A NÚMEROS
    const nuevoTotal = totalGastado + nuevoCosto;
    const presupuesto = parseFloat(String(detalles[0].orden.presupuesto));

    if (nuevoTotal > presupuesto) {
      const disponible = presupuesto - totalGastado;
      throw new HttpCustomException(
        400,
        `Presupuesto insuficiente. Disponible: ${disponible}, solicitado: ${nuevoCosto}`,
      );
    }
  }
}
