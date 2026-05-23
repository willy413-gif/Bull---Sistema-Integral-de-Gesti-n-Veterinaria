import { Injectable } from '@nestjs/common';
import { Raza } from './entity/raza.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm/repository/Repository';
import { listarRazaDto } from './dto/respuesta.raza.dto';
import { crearRazaDto } from './dto/peticion.rza.dto';
import { TipoAnimal } from '../tipo-paciente/entity/tipoAnimal.entity';

@Injectable()
export class TipoRazaService {
  constructor(
    @InjectRepository(Raza, 'write')
    private readonly repo_es: Repository<Raza>,
    @InjectRepository(Raza, 'read')
    private readonly repo_le: Repository<Raza>,
  ) {}

  async listaPorTipoAnimal(tipoAnimalId: number): Promise<listarRazaDto[]> {
    const razas = await this.repo_le.find({
      where: { tipoAnimal: { id: tipoAnimalId } },
      relations: ['tipoAnimal'],
    });
    return razas.map((raza) => ({
      id: raza.id,
      nombre: raza.nombre,
      descripcion: raza.descripcion,
      tipoAnimal: raza.tipoAnimal,
    }));
  }

  async registrarRaza(raza: crearRazaDto) {
    const existe = await this.repo_le.findOne({
      where: {
        nombre: raza.nombre,
        tipoAnimal: { id: raza.animal },
      },
      relations: ['tipoAnimal'],
    });
    if (existe) {
      throw new Error('La raza ya existe');
    }

    const nuevaRaza = this.repo_es.create({
      nombre: raza.nombre,
      descripcion: raza.descripcion,
      tipoAnimal: { id: raza.animal } as TipoAnimal,
    });
    await this.repo_es.save(nuevaRaza);
    return { mensaje: 'Raza registrada exitosamente' };
  }

  async updateRaza(id: number, raza: Partial<crearRazaDto>) {
    const razaExistente = await this.repo_le.findOne({
      where: { id: id },
      relations: ['tipoAnimal'],
    });

    if (!razaExistente) {
      throw new Error('Raza no encontrada');
    }

    if (raza.nombre != razaExistente.nombre) {
      const existe = await this.repo_le.findOne({
        where: {
          nombre: raza.nombre,
          tipoAnimal: { id: razaExistente.tipoAnimal.id },
        },
      });
      if (existe) {
        throw new Error('La raza ya existe');
      }
    }

    const razaActualizada = this.repo_es.merge(razaExistente, raza);
    await this.repo_es.save(razaActualizada);
    return { mensaje: 'Raza actualizada exitosamente' };
  }
}
