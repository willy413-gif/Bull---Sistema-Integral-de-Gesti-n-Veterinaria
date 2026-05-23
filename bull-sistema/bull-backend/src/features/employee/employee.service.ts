/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-return */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable prettier/prettier */
import { Injectable } from '@nestjs/common';
import { Repository } from 'typeorm/repository/Repository';
import { Employee } from './entity/employee.entity';
import { RedisService } from '@/cache/redis.service';
import {
  DashboardRecepcionistaDto,
  DashboardVeterinarioDto,
  DashboardAdminDto,
  ListarEmpleadoDto,
  ResumenEmpleadoDto,
} from './dto/response.empleado.dto';
import { HttpCustomException } from '@/common/exceptions/http-custom.exception';
import {
  ActualizaPerfilDto,
  RegistraEmpleadoDto,
} from './dto/request.empelado.dto';
import { InjectRepository } from '@nestjs/typeorm/dist/common/typeorm.decorators';
import { ReniecService } from '@/reniec/reniec.service';
import {
  estadoCita,
  estadoDetalleCompra,
  estadoEmpleado,
  estadoTratamiento,
  estadoVenta,
  StatusUser,
} from '@/common/enums/estados.enum';
import { tipoPresentacion } from '@/common/enums/tipos.enum';
import { UserService } from '../user/user.service';
import { RoleUser } from '@/common/enums/roles.enum';

@Injectable()
export class EmployeeService {
  constructor(
    @InjectRepository(Employee, 'read')
    private readonly repo_le: Repository<Employee>,
    @InjectRepository(Employee, 'write')
    private readonly repo_es: Repository<Employee>,
    private readonly redisService: RedisService,
    private readonly reniec: ReniecService,
    private readonly userService: UserService,
  ) {}

  async findByAll(): Promise<ListarEmpleadoDto[]> {
    const empleados = await this.repo_es.find({ relations: ['usuario'] });
    return empleados.map((employee) => ({
      id: employee.id,
      nombre: employee.nombre,
      apellido: employee.apellido,
      dni: employee.dni,
      sexo: employee.sexo,
      telefono: employee.telefono,
      cargo: employee.cargo,
      fechaNacimiento: employee.fechaNacimiento,
      salario: employee.salario,
      user: employee.usuario ? employee.usuario.email : 'no asignado',
      estado: employee.estado,
    }));
  }

  async findByDni(dni: string): Promise<ListarEmpleadoDto> {
    const employee = await this.repo_es.findOne({ where: { dni: dni } });
    if (!employee || employee === null) {
      throw new HttpCustomException(500, 'Empleado no encontrado');
    }
    return {
      id: employee.id,
      nombre: employee.nombre,
      apellido: employee.apellido,
      dni: employee.dni,
      sexo: employee.sexo,
      telefono: employee.telefono,
      cargo: employee.cargo,
      fechaNacimiento: employee.fechaNacimiento,
      salario: employee.salario,
      user: employee.usuario ? employee.usuario.email : 'no asignado',
      estado: employee.estado,
    };
  }

  async findById(id: number) {
    const employee = await this.repo_es.findOne({ where: { id: id } });
    if (!employee || employee === null) {
      throw new HttpCustomException(404, 'Empleado no encontrado');
    }
    return employee;
  }

  async findByUserId(userId: number): Promise<ListarEmpleadoDto> {
    const employee = await this.repo_es.findOne({
      where: { usuario: { id: userId } },
      relations: ['usuario'],
    });
    if (!employee || employee === null) {
      throw new HttpCustomException(
        404,
        'Empleado no encontrado para este usuario',
      );
    }
    return {
      id: employee.id,
      nombre: employee.nombre,
      apellido: employee.apellido,
      dni: employee.dni,
      sexo: employee.sexo,
      telefono: employee.telefono,
      cargo: employee.cargo,
      fechaNacimiento: employee.fechaNacimiento,
      salario: employee.salario,
      user: employee.usuario ? employee.usuario.email : 'no asignado',
      estado: employee.estado,
    };
  }

  async BuscarPorUser(userId: number): Promise<Employee> {
    const employee = await this.repo_es.findOne({
      where: { usuario: { id: userId } },
      relations: ['usuario'],
    });
    if (!employee || employee === null) {
      throw new HttpCustomException(
        404,
        'Empleado no encontrado para este usuario',
      );
    }
    return employee;
  }

  async findResumenByUserId(userId: number): Promise<ResumenEmpleadoDto> {
    const employee = await this.repo_es
      .createQueryBuilder('employee')
      .leftJoin('employee.usuario', 'user')
      .select(['employee.nombre', 'employee.apellido', 'employee.cargo'])
      .where('user.id = :userId', { userId })
      .getOne();

    if (!employee || employee === null) {
      throw new HttpCustomException(
        404,
        'Empleado no encontrado para este usuario',
      );
    }

    return {
      nombre: employee.nombre,
      apellido: employee.apellido,
      cargo: employee.cargo,
    };
  }

  async create(partial: RegistraEmpleadoDto) {
    const existe = await this.repo_es.findOne({ where: { dni: partial.dni } });
    if (existe && existe !== null) {
      throw new HttpCustomException(400, 'Ya existe un empleado con ese DNI');
    }
    await this.reniec.consultarDni(partial.dni);
    const employee = this.repo_es.create(partial);
    await this.repo_es.save(employee);
    return { message: 'Empleado registrado exitosamente' };
  }

  async updatePerfil(userId: number, partial: Partial<ActualizaPerfilDto>) {
    const employee = await this.repo_es.findOne({
      where: { usuario: { id: userId } },
      relations: ['usuario'],
    });

    if (!employee) {
      throw new HttpCustomException(404, 'Empleado no encontrado');
    }

    if (partial.dni) {
      if (partial.dni !== employee.dni) {
        const existeOtroDni = await this.repo_es.findOne({
          where: { dni: partial.dni },
        });

        if (existeOtroDni) {
          throw new HttpCustomException(
            400,
            'Ya existe otro empleado con ese DNI',
          );
        }
      }

      await this.reniec.consultarDni(partial.dni);
    }

    const updateResult = await this.repo_es.update(employee.id, partial);

    if (updateResult.affected === 0) {
      throw new HttpCustomException(400, 'Error al actualizar el empleado');
    }

    return this.repo_es.findOne({ where: { id: employee.id } });
  }

  async updateEstado(id: number, estado: estadoEmpleado, email: string) {
    const employee = await this.repo_es.findOne({
      where: { id },
      relations: ['usuario'],
    });
    if (!employee) {
      throw new HttpCustomException(404, 'Empleado no encontrado');
    }

    if (employee.usuario.email === email) {
      throw new HttpCustomException(400, 'No puedes cambiar tu propio estado');
    }

    const updateResult = await this.repo_es.update(employee.id, { estado });
    if (updateResult.affected === 0) {
      throw new HttpCustomException(500, 'Error al actualizar el empleado');
    }

    if (estado !== estadoEmpleado.ACTIVO && employee.usuario) {
      await this.userService.updateEstado(
        employee.usuario.id,
        StatusUser.DESHABILITADO,
        email,
      );
    }

    return { message: 'Estado del empleado actualizado correctamente' };
  }

  async updateEmpleado(id: number, partial: Partial<RegistraEmpleadoDto>) {
    const employee = await this.repo_es.findOne({ where: { id: id } });
    if (!employee) {
      throw new HttpCustomException(404, 'Empleado no encontrado');
    }

    if (partial.dni) {
      if (partial.dni !== employee.dni) {
        const existeOtroDni = await this.repo_es.findOne({
          where: { dni: partial.dni },
        });

        if (existeOtroDni) {
          throw new HttpCustomException(
            400,
            'Ya existe otro empleado con ese DNI',
          );
        }
      }

      await this.reniec.consultarDni(partial.dni);
    }

    const updateResult = await this.repo_es.update(employee.id, partial);

    if (updateResult.affected === 0) {
      throw new HttpCustomException(400, 'Error al actualizar el empleado');
    }

    return { message: 'Empleado actualizado exitosamente' };
  }

  async delete(id: number): Promise<{ message: string }> {
    const employee = await this.repo_es.findOne({ where: { id } });
    if (!employee) {
      throw new HttpCustomException(404, 'Empleado no encontrado');
    }
    await this.repo_es.delete(id);
    return { message: 'Empleado eliminado correctamente' };
  }

  async DashBoardRescepcionista(
    fechaInicio: Date,
    fechaFin: Date,
    userId: number,
  ): Promise<DashboardRecepcionistaDto> {
    return await this.repo_es.manager.transaction(async (manager) => {
      const empleado = await manager.findOne(Employee, {
        select: ['id', 'nombre', 'apellido', 'cargo'],
        where: { usuario: { id: userId, role: RoleUser.RECEPCIONISTA } },
        relations: ['usuario'],
      });

      if (!empleado) {
        throw new HttpCustomException(404, 'Empleado no encontrado');
      }

      const ventasRecientes = await manager
        .getRepository('venta')
        .createQueryBuilder('venta')
        .leftJoinAndSelect('venta.cliente', 'cliente')
        .where('venta.encargadoId = :empleadoId', { empleadoId: empleado.id })
        .andWhere('venta.fechaRegistro BETWEEN :fechaInicio AND :fechaFin', {
          fechaInicio,
          fechaFin,
        })
        .orderBy('venta.fechaRegistro', 'DESC')
        .select(['venta.id', 'venta.fechaRegistro', 'venta.precioTotal'])
        .getMany();

      const comprasAsignadas = await manager
        .getRepository('detalleCompra')
        .createQueryBuilder('compra')
        .leftJoinAndSelect('compra.orden', 'ordenCompra')
        .where('compra.encargadoId = :empleadoId', { empleadoId: empleado.id })
        .andWhere('compra.estado = :estado', {
          estado: estadoDetalleCompra.ASIGNADA,
        })
        .andWhere(
          'ordenCompra.fechaLimite BETWEEN :fechaInicio AND :fechaFin',
          {
            fechaInicio,
            fechaFin,
          },
        )
        .orderBy('ordenCompra.fechaLimite', 'DESC')
        .getMany();

      const citas = await manager
        .getRepository('cita')
        .createQueryBuilder('cita')
        .where('cita.estado = :estado', { estado: estadoCita.PROGRAMADA })
        .andWhere('cita.fechaProgramada BETWEEN :fechaInicio AND :fechaFin', {
          fechaInicio,
          fechaFin,
        })
        .orderBy('cita.fechaProgramada', 'DESC')
        .getMany();

      const totales = {
        numeroVentas: ventasRecientes.length,
        numeroCompras: comprasAsignadas.length,
        ventas: Number(
          ventasRecientes
            .reduce((sum, venta) => sum + Number(venta.precioTotal || 0), 0)
            .toFixed(2),
        ),
        compras: Number(
          comprasAsignadas
            .reduce((sum, compra) => sum + Number(compra.costo_total || 0), 0)
            .toFixed(2),
        ),
      };

      return {
        empleado: {
          id: empleado.id,
          nombre: empleado.nombre,
          apellido: empleado.apellido,
          cargo: empleado.cargo,
        },
        comprasAsignadas: comprasAsignadas.map((compra) => ({
          id: compra.id,
          total: Number(compra.costo_total || 0).toFixed(2),
          estado: compra.estado,
          orden: {
            id: compra.orden.id,
            fechaLimite: compra.orden.fechaLimite,
            fechaCreacion: compra.orden.fechaCreacion,
          },
        })),
        citasProgramadas: citas.map((cita) => ({
          id: cita.id,
          fechaProgramada: cita.fechaProgramada,
          horaProgramada: cita.horaProgramada,
          estado: cita.estado,
        })),
        totales: {
          numeroVentas: totales.numeroVentas,
          numeroCompras: totales.numeroCompras,
          ventas: totales.ventas,
          compras: totales.compras,
        },
      };
    });
  }

  async DashBoardVeterinario(
    fechaInicio: Date,
    fechaFin: Date,
    userId: number,
  ): Promise<DashboardVeterinarioDto> {
    return await this.repo_le.manager.transaction(async (manager) => {
      const veterinario = await manager.findOne(Employee, {
        select: ['id', 'nombre', 'apellido', 'cargo'],
        where: { usuario: { id: userId, role: RoleUser.VETERINARIO } },
        relations: ['usuario'],
      });

      if (!veterinario) {
        throw new HttpCustomException(404, 'Veterinario no encontrado');
      }

      const citasProgramadas = await manager
        .getRepository('cita')
        .createQueryBuilder('cita')
        .leftJoinAndSelect('cita.tipoCita', 'servicio')
        .where('cita.estado = :estadoProgramada', {
          estadoProgramada: estadoCita.PROGRAMADA,
        })
        .andWhere('cita.fechaProgramada BETWEEN :fechaInicio AND :fechaFin', {
          fechaInicio,
          fechaFin,
        })
        .orderBy('cita.fechaProgramada', 'ASC')
        .addOrderBy('cita.horaProgramada', 'ASC')
        .getMany();

      const citasAtendidas = await manager
        .getRepository('cita')
        .createQueryBuilder('cita')
        .leftJoinAndSelect('cita.tipoCita', 'servicio')
        .leftJoinAndSelect('cita.detalleHistorial', 'detalle')
        .leftJoinAndSelect('detalle.historial', 'historial')
        .leftJoinAndSelect('historial.paciente', 'paciente')
        .where('cita.encargadoId = :veterinarioId', {
          veterinarioId: veterinario.id,
        })
        .andWhere('cita.estado = :estadoAtendida', {
          estadoAtendida: estadoCita.ATENDIDA,
        })
        .andWhere('cita.fechaProgramada BETWEEN :fechaInicio AND :fechaFin', {
          fechaInicio,
          fechaFin,
        })
        .orderBy('cita.fechaProgramada', 'DESC')
        .addOrderBy('cita.horaProgramada', 'ASC')
        .getMany();

      const tratamientosActivos = await manager
        .getRepository('tratamiento')
        .createQueryBuilder('tratamiento')
        .leftJoinAndSelect('tratamiento.detalleHistorial', 'detalle')
        .leftJoinAndSelect('detalle.cita', 'cita')
        .leftJoinAndSelect('detalle.historial', 'historial')
        .leftJoinAndSelect('historial.paciente', 'paciente')
        .where('cita.encargadoId = :veterinarioId', {
          veterinarioId: veterinario.id,
        })
        .andWhere('tratamiento.estado = :estadoActivo', {
          estadoActivo: estadoTratamiento.EN_PROGRESO,
        })
        .orderBy('tratamiento.fechaInicio', 'DESC')
        .getMany();

      // Calcular totales
      const totales = {
        citasProgramadas: citasProgramadas.length,
        citasAtendidas: citasAtendidas.length,
        tratamientosActivos: tratamientosActivos.length,
        totalCitas: citasProgramadas.length + citasAtendidas.length,
      };

      return {
        empleado: {
          id: veterinario.id,
          nombre: veterinario.nombre,
          apellido: veterinario.apellido,
          cargo: veterinario.cargo,
        },
        citasAtendidas: citasAtendidas.map((cita) => ({
          id: cita.id,
          fechaProgramada: cita.fechaProgramada,
          horaProgramada: cita.horaProgramada,
          estado: cita.estado,
          servicio: cita.tipoCita?.nombre || 'No especificado',
          detalleHistorial: cita.detalleHistorial.id,
          paciente: {
            id: cita.detalleHistorial?.historial?.paciente?.id || null,
            nombre:
              cita.detalleHistorial?.historial?.paciente?.nombre ||
              'Sin asignar',
            codigo: cita.detalleHistorial?.historial?.paciente?.codigo || 'N/A',
          },
        })),
        tratamientosActivos: tratamientosActivos.map((tratamiento) => ({
          id: tratamiento.id,
          nombre: tratamiento.nombre,
          fechaInicio: tratamiento.fechaInicio,
          fechaFin: tratamiento.fechaFin,
          detalleHistorial: tratamiento.detalleHistorial.id,
          paciente: {
            id: tratamiento.detalleHistorial?.historial?.paciente?.id || null,
            nombre:
              tratamiento.detalleHistorial?.historial?.paciente?.nombre ||
              'Sin asignar',
            codigo:
              tratamiento.detalleHistorial?.historial?.paciente?.codigo ||
              'N/A',
          },
        })),
        totales: {
          citasProgramadas: totales.citasProgramadas,
          citasAtendidas: totales.citasAtendidas,
          tratamientosActivos: totales.tratamientosActivos,
          totalCitas: totales.totalCitas,
        },
      };
    });
  }

  async DashBoardAdmin(
    fechaInicio: Date,
    fechaFin: Date,
    userId: number,
  ): Promise<DashboardAdminDto> {
    return await this.repo_es.manager.transaction(async (manager) => {
      const admin = await manager.findOne(Employee, {
        select: ['id', 'nombre', 'apellido', 'cargo'],
        where: { usuario: { id: userId, role: RoleUser.ADMIN } },
        relations: ['usuario'],
      });

      if (!admin) {
        throw new HttpCustomException(404, 'Empleado no encontrado');
      }

      const [
        ventasCompletadas,
        ventasCanceladas,
        comprasCompletadas,
        comprasPendientes,
        comprasNoAsignadas,
        comprasAsignadas,
        comprasAlertas,
        citasMetricas,
        stockInfo,
        empleadosMetricas,
      ] = await Promise.all([
        manager
          .getRepository('venta')
          .createQueryBuilder('venta')
          .leftJoinAndSelect('venta.encargado', 'empleado')
          .where('venta.estado = :estado', { estado: estadoVenta.ATENDIDA })
          .andWhere('venta.fechaRegistro BETWEEN :fechaInicio AND :fechaFin', {
            fechaInicio,
            fechaFin,
          })
          .orderBy('venta.fechaRegistro', 'DESC')
          .getMany(),

        manager
          .getRepository('venta')
          .createQueryBuilder('venta')
          .where('venta.estado = :estado', { estado: estadoVenta.CANCELADA })
          .andWhere('venta.fechaRegistro BETWEEN :fechaInicio AND :fechaFin', {
            fechaInicio,
            fechaFin,
          })
          .getCount(),

        // Compras completadas
        manager
          .getRepository('detalleCompra')
          .createQueryBuilder('compra')
          .leftJoinAndSelect('compra.orden', 'ordenCompra')
          .leftJoinAndSelect('compra.encargado', 'empleado')
          .where('compra.estado = :estado', {
            estado: estadoDetalleCompra.COMPLETADA,
          })
          .andWhere(
            'ordenCompra.fechaCreacion BETWEEN :fechaInicio AND :fechaFin',
            {
              fechaInicio,
              fechaFin,
            },
          )
          .orderBy('ordenCompra.fechaCreacion', 'DESC')
          .getMany(),

        // Compras pendientes totales
        manager
          .getRepository('detalleCompra')
          .createQueryBuilder('compra')
          .where('compra.estado IN (:...estados)', {
            estados: [
              estadoDetalleCompra.NO_ASIGNADA,
              estadoDetalleCompra.ASIGNADA,
            ],
          })
          .getCount(),

        // Compras no asignadas
        manager
          .getRepository('detalleCompra')
          .createQueryBuilder('compra')
          .where('compra.estado = :estado', {
            estado: estadoDetalleCompra.NO_ASIGNADA,
          })
          .getCount(),

        // Compras asignadas
        manager
          .getRepository('detalleCompra')
          .createQueryBuilder('compra')
          .where('compra.estado = :estado', {
            estado: estadoDetalleCompra.ASIGNADA,
          })
          .getCount(),

        // Compras con alertas de vencimiento (próximas a vencer en 7 días)
        manager
          .getRepository('detalleCompra')
          .createQueryBuilder('compra')
          .leftJoinAndSelect('compra.orden', 'ordenCompra')
          .leftJoinAndSelect('compra.proveedor', 'proveedor')
          .where('compra.estado IN (:...estados)', {
            estados: [
              estadoDetalleCompra.NO_ASIGNADA,
              estadoDetalleCompra.ASIGNADA,
            ],
          })
          .andWhere('ordenCompra.fechaLimite <= :fechaAlerta', {
            fechaAlerta: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 días desde hoy
          })
          .orderBy('ordenCompra.fechaLimite', 'ASC')
          .getMany(),

        // === CONSULTA CONSOLIDADA DE CITAS ===
        manager
          .getRepository('cita')
          .createQueryBuilder('cita')
          .select([
            'COUNT(CASE WHEN cita.estado = :programada THEN 1 END) as programadas',
            'COUNT(CASE WHEN cita.estado = :atendida THEN 1 END) as atendidas',
            'COUNT(CASE WHEN cita.estado = :cancelada THEN 1 END) as canceladas',
          ])
          .where('cita.fechaProgramada BETWEEN :fechaInicio AND :fechaFin', {
            fechaInicio,
            fechaFin,
          })
          .setParameters({
            programada: estadoCita.PROGRAMADA,
            atendida: estadoCita.ATENDIDA,
            cancelada: estadoCita.CANCELADA,
          })
          .getRawOne(),

        // === CONSULTA CONSOLIDADA DE STOCK ===
        manager
          .getRepository('stock')
          .createQueryBuilder('stock')
          .leftJoinAndSelect('stock.producto', 'producto')
          .select([
            'stock.id',
            'stock.presentacion',
            'stock.stock',
            'stock.stockMinimo',
            'producto.id',
            'producto.nombre',
            'CASE WHEN stock.stock <= 5 THEN 1 ELSE 0 END as esCritico',
            'CASE WHEN stock.stock <= stock.stockMinimo THEN 1 ELSE 0 END as esBajo',
          ])
          .where('stock.stock <= stock.stockMinimo OR stock.stock <= 5')
          .orderBy('stock.presentacion', 'ASC')
          .addOrderBy('stock.stock', 'ASC')
          .getRawMany(),

        // === CONSULTA CONSOLIDADA DE EMPLEADOS ===
        manager
          .getRepository('employee')
          .createQueryBuilder('empleado')
          .select([
            'COUNT(CASE WHEN empleado.estado = :activo THEN 1 END) as activos',
            'COUNT(CASE WHEN empleado.estado != :activo THEN 1 END) as inactivos',
          ])
          .setParameter('activo', estadoEmpleado.ACTIVO)
          .getRawOne(),
      ]);

      // === PROCESAMIENTO DE STOCK OPTIMIZADO ===
      const stockPorPresentacion = {
        [tipoPresentacion.UNIDAD]: { productos: [], criticos: 0, cantidad: 0 },
        [tipoPresentacion.CAJA]: { productos: [], criticos: 0, cantidad: 0 },
        [tipoPresentacion.BLISTER]: { productos: [], criticos: 0, cantidad: 0 },
      };

      let totalProductosStockBajo = 0;
      let totalProductosCriticos = 0;

      stockInfo.forEach((item: any) => {
        const presentacion = item.stock_presentacion;
        const esCritico = item.esCritico === 1;
        const esBajo = item.esBajo === 1;

        if (esBajo) {
          totalProductosStockBajo++;

          const producto = {
            id: item.stock_id,
            productoId: item.producto_id,
            nombre: item.producto_nombre,
            presentacion: presentacion,
            stock: item.stock_stock,
            stockMinimo: item.stock_stockMinimo,
            diferencia: item.stock_stockMinimo - item.stock_stock,
            criticidad: esCritico ? 'Crítico' : 'Bajo',
          };

          if (stockPorPresentacion[presentacion]) {
            stockPorPresentacion[presentacion].productos.push(producto);
            stockPorPresentacion[presentacion].cantidad++;

            if (esCritico) {
              stockPorPresentacion[presentacion].criticos++;
              totalProductosCriticos++;
            }
          }
        }
      });

      // === CÁLCULOS FINANCIEROS ===
      const ingresosTotales = ventasCompletadas.reduce(
        (sum, venta) => sum + Number(venta.precioTotal || 0),
        0,
      );
      const costosTotales = comprasCompletadas.reduce(
        (sum, compra) => sum + Number(compra.costo_total || 0),
        0,
      );
      const gananciaBruta = ingresosTotales - costosTotales;

      // === EXTRAER MÉTRICAS DE CITAS ===
      const citasProgramadas = Number(citasMetricas.programadas || 0);
      const citasAtendidas = Number(citasMetricas.atendidas || 0);
      const citasCanceladas = Number(citasMetricas.canceladas || 0);

      // === EXTRAER MÉTRICAS DE EMPLEADOS ===
      const empleadosActivos = Number(empleadosMetricas.activos || 0);
      const empleadosInactivos = Number(empleadosMetricas.inactivos || 0);

      // === PROCESAR ALERTAS DE COMPRAS ===
      const alertasVencimiento = comprasAlertas.map((compra) => {
        const fechaLimiteStr = String(compra.orden.fechaLimite);
        const fechaLimite = new Date(fechaLimiteStr);
        const hoy = new Date();
        const diasRestantes = Math.ceil(
          (fechaLimite.getTime() - hoy.getTime()) / (1000 * 60 * 60 * 24),
        );

        return {
          id: compra.id,
          ordenId: compra.orden.id,
          fechaLimite: fechaLimite,
          diasRestantes: diasRestantes,
          proveedor: compra.proveedor?.nombre || 'Sin asignar',
          costoTotal: Number(compra.costo_total || 0),
        };
      });

      return {
        admin: {
          id: admin.id,
          nombre: admin.nombre,
          apellido: admin.apellido,
          cargo: admin.cargo,
        },
        financiero: {
          ingresos: {
            total: Number(ingresosTotales.toFixed(2)),
            numeroVentas: ventasCompletadas.length,
            ventasCanceladas: ventasCanceladas,
            promedioVenta:
              ventasCompletadas.length > 0
                ? Number(
                    (ingresosTotales / ventasCompletadas.length).toFixed(2),
                  )
                : 0,
          },
          egresos: {
            total: Number(costosTotales.toFixed(2)),
            numeroCompras: comprasCompletadas.length,
            comprasPendientes: comprasPendientes,
            promedioCompra:
              comprasCompletadas.length > 0
                ? Number((costosTotales / comprasCompletadas.length).toFixed(2))
                : 0,
          },
          rentabilidad: {
            gananciaBruta: Number(gananciaBruta.toFixed(2)),
            margenGanancia:
              ingresosTotales > 0
                ? Number(((gananciaBruta / ingresosTotales) * 100).toFixed(2))
                : 0,
          },
        },
        operaciones: {
          citas: {
            programadas: citasProgramadas,
            atendidas: citasAtendidas,
            canceladas: citasCanceladas,
            total: citasProgramadas + citasAtendidas + citasCanceladas,
            tasaAtencion:
              citasProgramadas + citasAtendidas > 0
                ? Number(
                    (
                      (citasAtendidas / (citasProgramadas + citasAtendidas)) *
                      100
                    ).toFixed(2),
                  )
                : 0,
          },
          compras: {
            noAsignadas: comprasNoAsignadas,
            asignadas: comprasAsignadas,
            completadas: comprasCompletadas.length,
            total:
              comprasNoAsignadas + comprasAsignadas + comprasCompletadas.length,
            alertasVencimiento: alertasVencimiento,
          },
        },
        inventario: {
          resumen: {
            totalProductosStockBajo: totalProductosStockBajo,
            totalProductosCriticos: totalProductosCriticos,
          },
          porPresentacion: {
            unidades: stockPorPresentacion[tipoPresentacion.UNIDAD],
            cajas: stockPorPresentacion[tipoPresentacion.CAJA],
            blisters: stockPorPresentacion[tipoPresentacion.BLISTER],
          },
        },
        recursosHumanos: {
          empleados: {
            activos: empleadosActivos,
            inactivos: empleadosInactivos,
            total: empleadosActivos + empleadosInactivos,
          },
        },
      };
    });
  }
}
