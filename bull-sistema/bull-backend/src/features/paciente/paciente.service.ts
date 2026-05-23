import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm/dist/common/typeorm.decorators';
import { Paciente } from './entity/paciente.entity';
import { Repository } from 'typeorm/repository/Repository';
import { listarPacientes } from './dto/respuestas.pacientes.dto';
import { crearPacienteDto } from './dto/peticiones.pacientes.dto';
import { HttpCustomException } from '@/common/exceptions/http-custom.exception';
import { estadoPaciente } from '@/common/enums/estados.enum';
import { Raza } from './tipo-raza/entity/raza.entity';
import { Cliente } from '@/features/cliente/entity/cliente.entity';

@Injectable()
export class PacienteService {
  constructor(
    @InjectRepository(Paciente, 'read')
    private readonly repo_le: Repository<Paciente>,
    @InjectRepository(Paciente, 'write')
    private readonly repo_es: Repository<Paciente>,
  ) {}

  async findAll(): Promise<listarPacientes[]> {
    const pacientes = await this.repo_le.find({
      relations: ['raza', 'raza.tipoAnimal', 'cliente', 'historial'],
    });

    return pacientes.map((paciente) => ({
      id: paciente.id,
      codigo: paciente.codigo,
      nombre: paciente.nombre,
      fechaNacimiento: paciente.fechaNacimiento,
      fechaRegistro: paciente.fechaRegistro,
      estado: paciente.estado,
      sexo: paciente.sexo,
      animal: paciente.raza,
      dueno: {
        id: paciente.cliente?.id,
        nombre: paciente.cliente?.nombre,
      },
      historial: paciente.historial,
    }));
  }

  async findOne(id: number): Promise<listarPacientes> {
    const paciente = await this.repo_le.findOne({
      where: { id: id },
      relations: ['raza', 'raza.tipoAnimal', 'cliente', 'historial'],
    });

    if (!paciente) {
      throw new HttpCustomException(404, 'Paciente no encontrado');
    }

    return {
      id: paciente.id,
      codigo: paciente.codigo,
      nombre: paciente.nombre,
      fechaNacimiento: paciente.fechaNacimiento,
      fechaRegistro: paciente.fechaRegistro,
      estado: paciente.estado,
      sexo: paciente.sexo,
      animal: paciente.raza,
      dueno: {
        id: paciente.cliente?.id,
        nombre: paciente.cliente?.nombre,
      },
      historial: paciente.historial,
    };
  }

  async crearPaciente(pacienteDto: crearPacienteDto) {
    const nuevoPaciente = this.repo_es.create({
      codigo: await this.generarCodigoPaciente(),
      nombre: pacienteDto.nombre,
      fechaNacimiento: new Date(pacienteDto.fechaNacimiento),
      fechaRegistro: new Date(),
      sexo: pacienteDto.sexo,
      estado: estadoPaciente.ACTIVO,
      raza: { id: pacienteDto.razaId } as Raza,
      cliente: { id: pacienteDto.clienteId } as Cliente,
    });

    await this.repo_es.save(nuevoPaciente);
    return {
      mensaje: 'Paciente registrado exitosamente',
    };
  }

  async updatePaciente(id: number, pacienteDto: Partial<crearPacienteDto>) {
    const pacienteExistente = await this.repo_le.findOne({ where: { id: id } });

    if (!pacienteExistente) {
      throw new HttpCustomException(404, 'Paciente no encontrado');
    }

    if (pacienteDto.codigo && pacienteDto.codigo !== pacienteExistente.codigo) {
      const existeCodigo = await this.repo_le.findOne({
        where: { codigo: pacienteDto.codigo },
      });
      if (existeCodigo) {
        throw new HttpCustomException(
          400,
          'Ya existe un paciente con este código',
        );
      }
    }

    const pacienteActualizado = this.repo_es.merge(pacienteExistente, {
      ...pacienteDto,
      cliente: pacienteDto.clienteId
        ? ({ id: pacienteDto.clienteId } as Cliente)
        : undefined,
      raza: pacienteDto.razaId
        ? ({ id: pacienteDto.razaId } as Raza)
        : undefined,
    });

    return await this.repo_es.save(pacienteActualizado);
  }

  async generarCodigoPaciente(): Promise<string> {
    const ultimoServicio = await this.repo_le.find({
      order: { id: 'DESC' },
      take: 1,
    });

    const siguienteId =
      ultimoServicio.length > 0 ? ultimoServicio[0].id + 1 : 1;
    const nuevoCodigo = `M${siguienteId.toString().padStart(4, '0')}`;

    return nuevoCodigo;
  }
}
