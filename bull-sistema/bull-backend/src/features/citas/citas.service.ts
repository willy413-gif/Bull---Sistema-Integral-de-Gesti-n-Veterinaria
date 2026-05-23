/* eslint-disable @typescript-eslint/no-unsafe-enum-comparison */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import { Injectable } from '@nestjs/common';
import { Cita } from './entity/citas.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  ListarCitaDto,
  detalleCitaDto,
  CitaPdfDto,
} from './dto/respuestas.citas.dto';
import { registrarCitaDto } from './dto/peticiones.citasl.dto';
import { Servicio } from '../servicio/entity/servicio.entity';
import { Employee } from '../employee/entity/employee.entity';
import { DetalleHistorial } from '../detalle-historial/entity/detalleHistorial.entity';
import { Historial } from '../historial/entity/historial.entity';
import { HttpCustomException } from '@/common/exceptions/http-custom.exception';
import { estadoCita } from '@/common/enums/estados.enum';
import { JwtPayload } from '@/common/types/jwt-payload.type';
import { RoleUser } from '@/common/enums/roles.enum';

@Injectable()
export class CitasService {
  constructor(
    @InjectRepository(Cita, 'write')
    private readonly repo_es: Repository<Cita>,
    @InjectRepository(Cita, 'read')
    private readonly repo_le: Repository<Cita>,
  ) {}

  async findAll(): Promise<ListarCitaDto[]> {
    const citas = await this.repo_le.find({
      relations: [
        'tipoCita',
        'encargado',
        'detalleHistorial',
        'detalleHistorial.historial',
        'detalleHistorial.historial.paciente',
        'detalleHistorial.historial.paciente.raza',
        'detalleHistorial.historial.paciente.cliente',
      ],
    });

    return citas.map((cita) => {
      return {
        id: cita.id,
        fechaProgramada: cita.fechaProgramada,
        horaProgramada: cita.horaProgramada,
        tipoCita: {
          nombre: cita.tipoCita.nombre,
          precio: cita.tipoCita.precio,
          tipo: cita.tipoCita.tipo,
        },
        estado: cita.estado,
        encargado: cita.encargado
          ? {
              dni: cita.encargado.dni,
              nombre: cita.encargado.nombre,
            }
          : null,
        detalleHistorial: cita.detalleHistorial
          ? {
              id: cita.detalleHistorial.id,
              Historial: cita.detalleHistorial.historial.codigo,
            }
          : null,
        Paciente: cita.detalleHistorial.historial.paciente
          ? {
              nombre: cita.detalleHistorial.historial.paciente.nombre,
              raza: cita.detalleHistorial.historial.paciente.raza.nombre,
              cliente: {
                nombre: cita.detalleHistorial.historial.paciente.cliente.nombre,
                telefono:
                  cita.detalleHistorial.historial.paciente.cliente.telefono,
              },
            }
          : null,
      };
    }) as unknown as ListarCitaDto[];
  }

  async findByEstado(estado: string): Promise<detalleCitaDto[]> {
    const citas = await this.repo_le.find({
      where: { estado: estado as estadoCita },
      relations: [
        'tipoCita',
        'encargado',
        'detalleHistorial',
        'detalleHistorial.historial',
        'detalleHistorial.historial.paciente',
        'detalleHistorial.historial.paciente.raza',
        'detalleHistorial.historial.paciente.cliente',
      ],
    });

    return citas.map((cita) => {
      return {
        id: cita.id,
        fechaProgramada: cita.fechaProgramada,
        horaProgramada: cita.horaProgramada,
        paciente: {
          nombre: cita.detalleHistorial.historial.paciente.nombre,
          raza: cita.detalleHistorial.historial.paciente.raza.nombre,
          cliente: {
            nombre: cita.detalleHistorial.historial.paciente.cliente.nombre,
            telefono: cita.detalleHistorial.historial.paciente.cliente.telefono,
          },
          estado: cita.estado,
        },
      };
    }) as unknown as detalleCitaDto[];
  }

  async registrarCita(cita: registrarCitaDto) {
    return await this.repo_es.manager.transaction(async (manager) => {
      try {
        const historial = await manager.findOne(Historial, {
          where: { paciente: { id: cita.pacienteId } },
          relations: ['paciente', 'paciente.cliente'],
        });
        if (!historial) {
          throw new HttpCustomException(
            404,
            'No se encontró historial para el paciente dado',
          );
        }
        const servicio = await manager.findOne(Servicio, {
          where: { id: cita.tipoCita },
        });
        if (!servicio) {
          throw new HttpCustomException(
            404,
            'No se encontró el servicio especificado',
          );
        }
        let empleado: Employee | null = null;
        if (cita.encargado) {
          empleado = await manager.findOne(Employee, {
            where: { id: cita.encargado },
          });

          if (!empleado) {
            throw new HttpCustomException(
              404,
              'No se encontró el empleado especificado',
            );
          }
        }

        const citaData: Partial<Cita> = {
          fechaProgramada: new Date(cita.fechaProgramada),
          horaProgramada: cita.horaProgramada,
          estado: cita.estado,
          tipoCita: servicio,
        };

        if (empleado) {
          citaData.encargado = empleado;
        }

        const nuevaCita = manager.create(Cita, citaData);
        const citaGuardada = await manager.save(Cita, nuevaCita);

        const nuevoDetalleHistorial = manager.create(DetalleHistorial, {
          fecha: new Date(cita.fechaProgramada),
          receta: '',
          historial: historial,
          cita: citaGuardada,
        });

        const detalleHistorial = await manager.save(
          DetalleHistorial,
          nuevoDetalleHistorial,
        );

        return {
          mensaje: 'Cita registrada exitosamente',
          citaId: citaGuardada.id,
          detalleHistorialId: detalleHistorial.id,
        };
      } catch (error) {
        throw new HttpCustomException(
          500,
          `Error al crear la cita: ${error.message}`,
        );
      }
    });
  }

  async actualizarCita(id: number, data: Partial<registrarCitaDto>) {
    return await this.repo_es.manager.transaction(async (manager) => {
      try {
        const cita = await manager.findOne(Cita, {
          where: { id: id },
          relations: ['detalleHistorial', 'tipoCita'],
        });

        if (!cita) {
          throw new HttpCustomException(404, 'Cita no encontrada');
        }

        if (cita.estado !== estadoCita.PROGRAMADA) {
          throw new HttpCustomException(
            400,
            'Solo se pueden reprogramar citas con estado PROGRAMADA',
          );
        }

        cita.fechaProgramada = data.fechaProgramada
          ? new Date(data.fechaProgramada)
          : cita.fechaProgramada;
        cita.horaProgramada = data.horaProgramada
          ? data.horaProgramada
          : cita.horaProgramada;

        if (data.tipoCita != cita.tipoCita.id) {
          const servico = await manager.findOne(Servicio, {
            where: { id: data.tipoCita },
          });

          if (!servico) {
            throw new HttpCustomException(
              404,
              'No se encontró el servicio especificado',
            );
          }

          cita.tipoCita = servico;
        }

        await manager.save(Cita, cita);

        const detalleHistorial = await manager.findOne(DetalleHistorial, {
          where: { cita: { id: cita.detalleHistorial.id } },
        });

        if (!detalleHistorial) {
          throw new HttpCustomException(
            404,
            'Detalle de historial no encontrado para la cita',
          );
        }
        detalleHistorial.fecha = cita.fechaProgramada;
        await manager.save(DetalleHistorial, detalleHistorial);
        return { mensaje: 'Cita reprogramada exitosamente' };
      } catch (error) {
        throw new HttpCustomException(
          500,
          `Error al reprogramar la cita: ${error.message}`,
        );
      }
    });
  }

  async cancelarCita(id: number) {
    const cita = await this.repo_le.findOne({ where: { id: id } });

    if (!cita) {
      throw new HttpCustomException(404, 'Cita no encontrada');
    }
    cita.estado = estadoCita.CANCELADA;
    await this.repo_es.save(cita);

    return { mensaje: 'Cita cancelada exitosamente' };
  }

  async asignarCita(id: number, empleado: JwtPayload) {
    const cita = await this.repo_le.findOne({ where: { id: id } });

    if (!cita) {
      throw new HttpCustomException(404, 'Cita no encontrada');
    }

    if (cita.encargado) {
      throw new HttpCustomException(
        400,
        'La cita ya tiene un encargado asignado',
      );
    }
    if (cita.estado !== estadoCita.PROGRAMADA) {
      throw new HttpCustomException(
        400,
        'Solo se pueden asignar citas con estado PROGRAMADA',
      );
    }

    if (empleado.role !== RoleUser.VETERINARIO) {
      throw new HttpCustomException(
        400,
        'Solo se pueden asignar citas a veterinarios',
      );
    }

    const employeeId = parseInt(empleado.sub);
    cita.encargado = { id: employeeId } as Employee;
    await this.repo_es.save(cita);

    return { mensaje: 'Empleado asignado a la cita exitosamente' };
  }

  async findALLPdf(id: number): Promise<CitaPdfDto> {
    const cita = await this.repo_le.findOne({
      where: { id: id },
      relations: [
        'tipoCita',
        'encargado',
        'detalleHistorial',
        'detalleHistorial.historial',
        'detalleHistorial.historial.paciente',
        'detalleHistorial.historial.paciente.raza',
        'detalleHistorial.historial.paciente.cliente',
        'detalleHistorial.diagnostico',
        'detalleHistorial.tratamientos',
      ],
    });

    if (!cita) {
      throw new HttpCustomException(404, `Cita con ID ${id} no encontrada`);
    }

    if (cita.estado !== estadoCita.ATENDIDA) {
      throw new HttpCustomException(
        400,
        'Solo se pueden generar PDFs de citas con estado Atendidas',
      );
    }

    return {
      id: cita.id,
      fechaProgramada: cita.fechaProgramada,
      horaProgramada: cita.horaProgramada,
      estado: cita.estado,
      tipoCita: {
        nombre: cita.tipoCita.nombre,
        precio: cita.tipoCita.precio,
        tipo: cita.tipoCita.tipo,
      },
      encargado: cita.encargado
        ? {
            dni: cita.encargado.dni,
            nombre: cita.encargado.nombre,
            apellido: cita.encargado.apellido,
          }
        : null,
      paciente: {
        nombre: cita.detalleHistorial.historial.paciente.nombre,
        raza: cita.detalleHistorial.historial.paciente.raza.nombre,
        cliente: {
          nombre: cita.detalleHistorial.historial.paciente.cliente.nombre,
          telefono: cita.detalleHistorial.historial.paciente.cliente.telefono,
          email: cita.detalleHistorial.historial.paciente.cliente.correo || '',
        },
      },
      detalleHistorial: {
        id: cita.detalleHistorial.id,
        fecha: cita.detalleHistorial.fecha,
        receta: cita.detalleHistorial.receta || '',
      },
      diagnostico: cita.detalleHistorial.diagnostico
        ? {
            id: cita.detalleHistorial.diagnostico.id,
            sintomas: cita.detalleHistorial.diagnostico.sintomas,
            diagnostico: cita.detalleHistorial.diagnostico.diagnostico,
          }
        : null,
      tratamientos:
        cita.detalleHistorial.tratamientos &&
        cita.detalleHistorial.tratamientos.length > 0
          ? cita.detalleHistorial.tratamientos.map((tratamiento) => ({
              id: tratamiento.id,
              nombre: tratamiento.nombre,
              descripcion: tratamiento.descripcion,
              fechaInicio: tratamiento.fechaInicio,
              fechaFin: tratamiento.fechaFin,
              estado: tratamiento.estado,
            }))
          : null,
    };
  }
}
