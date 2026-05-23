/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-return */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { forwardRef, Inject, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Venta } from './entity/venta.entity';
import { Repository } from 'typeorm/repository/Repository';
import { RedisService } from '@/cache/redis.service';
import { tipoComprobante, tipoVenta } from '@/common/enums/tipos.enum';
import {
  RegistrarVentaDto,
  RegistrarVentaRapidaDto,
} from './dto/peticones.venta.dto';
import { ClienteService } from '../cliente/cliente.service';
import { DetalleVentaService } from '../detalle-venta/detalle-venta.service';
import { EmployeeService } from '../employee/employee.service';
import { VentaListDto, ventaPdf } from './dto/response.venta.dto';
import { estadoVenta } from '@/common/enums/estados.enum';

@Injectable()
export class VentaService {
  constructor(
    @InjectRepository(Venta, 'read')
    private readonly repo_le: Repository<Venta>,
    @InjectRepository(Venta, 'write')
    private readonly repo_es: Repository<Venta>,
    private readonly redisService: RedisService,
    private readonly clienteService: ClienteService,
    private readonly employeeService: EmployeeService,
    @Inject(forwardRef(() => DetalleVentaService))
    private readonly detalleVentaService: DetalleVentaService,
  ) {}

  async rellenarNumero(tipoComprobante: tipoComprobante): Promise<number> {
    const count = await this.repo_es.count({
      where: {
        tipoComprobante: tipoComprobante,
      },
    });
    const newCode = count + 1;
    return newCode;
  }

  async registrarVenta(ventaData: RegistrarVentaDto, encargado: number) {
    const existe = await this.repo_es.findOne({
      where: {
        serie: ventaData.serie,
        numero: ventaData.numero,
        tipoComprobante: ventaData.tipoComprobante,
      },
    });

    if (existe) {
      throw new Error(
        `La venta ${ventaData.serie}-${ventaData.numero} de tipo ${ventaData.tipoComprobante} ya existe.`,
      );
    }

    const encargadoExists = await this.employeeService.BuscarPorUser(encargado);
    const cliente = await this.clienteService.findByDocIdentidad(
      ventaData.cliente,
    );

    return await this.repo_es.manager.transaction(async (manager) => {
      try {
        const nuevaVenta = manager.create(Venta, {
          ...ventaData,
          fechaRegistro: new Date(),
          productos: 0,
          servicios: 0,
          estado: estadoVenta.ATENDIDA,
          cliente: { id: cliente.id },
          encargado: encargadoExists,
        });

        const ventaGuardada = await manager.save(nuevaVenta);
        const resultadoDetalles =
          await this.detalleVentaService.crearDetalleVenta(
            ventaGuardada,
            ventaData.detalles,
            manager,
          );
        await manager.update(Venta, ventaGuardada.id, {
          subTotal: resultadoDetalles.objDetalles.subtotal,
          descuentotal: resultadoDetalles.objDetalles.descuentoTotal,
          igvTotal: resultadoDetalles.objDetalles.igvtotal,
          precioTotal:
            resultadoDetalles.objDetalles.subtotal +
            resultadoDetalles.objDetalles.igvtotal,
          productos: resultadoDetalles.objDetalles.productos,
          servicios: resultadoDetalles.objDetalles.servicios,
        });
        return {
          mensaje: 'Venta registrada exitosamente',
        };
      } catch (error) {
        console.error('Error al registrar venta:', error);
        throw new Error(`Error al registrar la venta: ${error.message}`);
      }
    });
  }

  async registrarVentaRapida(
    ventaData: RegistrarVentaRapidaDto,
    encargado: number,
  ) {
    const existe = await this.repo_es.findOne({
      where: {
        serie: ventaData.serie,
        numero: ventaData.numero,
        tipoComprobante: ventaData.tipoComprobante,
      },
    });

    if (existe) {
      throw new Error(
        `La venta ${ventaData.serie}-${ventaData.numero} de tipo ${ventaData.tipoComprobante} ya existe.`,
      );
    }

    const encargadoExists = await this.employeeService.BuscarPorUser(encargado);

    return await this.repo_es.manager.transaction(async (manager) => {
      try {
        const nuevaVenta = manager.create(Venta, {
          ...ventaData,
          fechaRegistro: new Date(),
          productos: 0,
          servicios: 0,
          estado: estadoVenta.ATENDIDA,
          encargado: encargadoExists,
        });

        const ventaGuardada = await manager.save(nuevaVenta);
        const resultadoDetalles =
          await this.detalleVentaService.crearDetalleVenta(
            ventaGuardada,
            ventaData.detalles,
            manager,
          );
        await manager.update(Venta, ventaGuardada.id, {
          subTotal: resultadoDetalles.objDetalles.subtotal,
          descuentotal: resultadoDetalles.objDetalles.descuentoTotal,
          igvTotal: resultadoDetalles.objDetalles.igvtotal,
          precioTotal:
            resultadoDetalles.objDetalles.subtotal +
            resultadoDetalles.objDetalles.igvtotal,
          productos: resultadoDetalles.objDetalles.productos,
          servicios: resultadoDetalles.objDetalles.servicios,
        });
        return {
          mensaje: 'Venta registrada exitosamente',
        };
      } catch (error) {
        console.error('Error al registrar venta:', error);
        throw new Error(`Error al registrar la venta: ${error.message}`);
      }
    });
  }

  async findAll(): Promise<VentaListDto[]> {
    const ventas = await this.repo_le.find({
      relations: ['cliente', 'encargado'],
      order: { id: 'DESC' },
    });
    return ventas.map((venta) => ({
      id: venta.id,
      fechaRegistro: venta.fechaRegistro,
      serie: venta.serie,
      numero: venta.numero,
      tipoComprobante: venta.tipoComprobante,
      facturacion: venta.facturacion,
      productos: venta.productos,
      servicios: venta.servicios,
      precioTotal: venta.precioTotal,
      estado: venta.estado,
      clienteNombre: venta.cliente?.nombre || 'Venta Rápida',
      encargadoNombre: venta.encargado.nombre,
    }));
  }

  async findALLPdf(id: number): Promise<ventaPdf> {
    const venta = await this.repo_le.findOne({
      where: { id },
      relations: [
        'cliente',
        'encargado',
        'detalle',
        'detalle.producto',
        'detalle.servicio',
      ],
      order: { id: 'DESC' },
    });

    if (!venta) {
      throw new Error(`Venta con ID ${id} no encontrada`);
    }

    return {
      id: venta.id,
      fechaRegistro: venta.fechaRegistro,
      serie: venta.serie,
      numero: venta.numero,
      clienteNombre: venta.cliente?.nombre || 'Venta Rápida',
      clienteDocumento: venta.cliente?.docIdentidad || 'No especificado',
      clienteTelefono: venta.cliente?.telefono || 'No especificado',
      clienteEmail: venta.cliente?.correo || 'No especificado',
      clienteDireccion: venta.cliente?.direccion || 'No especificada',
      tipoComprobante: venta.tipoComprobante,
      descuentoTotal: venta.descuentotal,
      igvTotal: venta.igvTotal,
      precioTotal: venta.precioTotal,
      Detalles:
        venta.detalle?.map((detalle) => {
          // Obtener el nombre real del producto o servicio
          let nombreItem = 'Item no encontrado';

          if (detalle.item_tipo === tipoVenta.PRODUCTO && detalle.producto) {
            nombreItem = detalle.producto.nombre;
          } else if (
            detalle.item_tipo === tipoVenta.SERVICIO &&
            detalle.servicio
          ) {
            nombreItem = detalle.servicio.nombre;
          }

          return {
            id: detalle.id,
            ventaId: venta.id,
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
        }) || [],
    };
  }
}
