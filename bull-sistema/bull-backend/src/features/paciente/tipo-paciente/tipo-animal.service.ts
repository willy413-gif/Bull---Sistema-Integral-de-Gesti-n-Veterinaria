import { Injectable } from '@nestjs/common';
import { TipoAnimal } from './entity/tipoAnimal.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { HttpCustomException } from '@/common/exceptions/http-custom.exception';

@Injectable()
export class TipoAnimalService {
  constructor(
    @InjectRepository(TipoAnimal, 'write')
    private readonly repo_es: Repository<TipoAnimal>,
    @InjectRepository(TipoAnimal, 'read')
    private readonly repo_le: Repository<TipoAnimal>,
  ) {}

  async listarTipoAnimales(): Promise<TipoAnimal[]> {
    return this.repo_le.find();
  }

  async registrarTipoAnimal(tipoAnimal: TipoAnimal) {
    const existe = await this.repo_le.findOne({
      where: { nombre: tipoAnimal.nombre },
    });
    if (existe) {
      throw new HttpCustomException(400, 'El tipo de animal ya existe');
    }
    const nuevoTipoAnimal = this.repo_es.create({ ...tipoAnimal });
    await this.repo_es.save(nuevoTipoAnimal);
    return { mensaje: 'Tipo de animal registrado exitosamente' };
  }

  async updateTipoAnimal(id: number, nombre: string) {
    const result = await this.repo_es.update(id, { nombre: nombre });
    if (result.affected === 0) {
      throw new HttpCustomException(404, 'Tipo de animal no encontrado');
    }
    return { mensaje: 'Tipo de animal actualizado exitosamente' };
  }
}
