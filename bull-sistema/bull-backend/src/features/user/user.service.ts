/* eslint-disable @typescript-eslint/no-unused-vars */
import { RedisService } from '@/cache/redis.service';
import { Injectable } from '@nestjs/common';
import { User } from './entity/user.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { HttpCustomException } from '@/common/exceptions/http-custom.exception';
import { listarUserDTO } from './dto/response.user.dto';
import { StatusUser } from '@/common/enums/estados.enum';
import { RoleUser } from '@/common/enums/roles.enum';
// Import ListarUserDTO from its correct path

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User, 'write')
    private readonly repo_es: Repository<User>,
    @InjectRepository(User, 'read')
    private readonly repo_le: Repository<User>,
    private readonly redisService: RedisService,
  ) {}

  async findAll(): Promise<listarUserDTO[]> {
    const users = await this.repo_le.find({
      select: {
        id: true,
        email: true,
        role: true,
        fechaCreacion: true,
        estado: true,
        empleadoID: {
          nombre: true,
          apellido: true,
          dni: true,
        },
      },
      relations: ['empleadoID'],
    });
    return users.map((user) => ({
      id: user.id,
      email: user.email,
      role: user.role,
      estado: user.estado,
      fechaCreacion: user.fechaCreacion,
      nombre: user.empleadoID
        ? `${user.empleadoID.nombre} ${user.empleadoID.apellido}`
        : 'No asignado',
      cargo: user.empleadoID ? user.empleadoID.cargo : 'No asignado',
      dni: user.empleadoID ? user.empleadoID.dni : 'No asignado',
    }));
  }

  async findByEmail(email: string) {
    const user = await this.repo_le.findOne({ where: { email: email } });
    if (!user) {
      throw new HttpCustomException(404, 'Usuario no encontrado');
    }
    return user;
  }

  async findById(id: number) {
    const user = await this.repo_le.findOne({ where: { id: id } });
    if (!user) {
      throw new HttpCustomException(404, 'Usuario no encontrado');
    }
    return user;
  }

  async findByExists(email: string) {
    const user = await this.repo_es.findOne({ where: { email: email } });
    if (user) {
      return true;
    }
    return false;
  }

  async create(partial: Partial<User>) {
    const user = this.repo_es.create(partial);
    return this.repo_es.save(user);
  }

  async updatePassword(email: string, newPassword: string) {
    const resultado = await this.repo_es.update(
      { email: email },
      { password: newPassword },
    );
    if (resultado.affected === 0) {
      throw new HttpCustomException(404, 'Usuario no encontrado');
    }
    return { message: 'Contraseña actualizada exitosamente' };
  }

  async updateEstado(id: number, newEstado: string, email: string) {
    const user = await this.repo_es.findOne({ where: { id: id } });

    if (!user) {
      throw new HttpCustomException(404, 'Usuario no encontrado');
    }

    if (user.email === email) {
      throw new HttpCustomException(
        400,
        'No se puede cambiar el estado del propio usuario',
      );
    }
    const resultado = await this.repo_es.update(
      { id: id },
      { estado: newEstado as StatusUser },
    );
    if (resultado.affected === 0) {
      throw new HttpCustomException(404, 'Usuario no encontrado');
    }
    return { message: 'Estado actualizado exitosamente' };
  }

  async updateRole(id: number, newRole: string, emaila: string) {
    const user = await this.repo_es.findOne({ where: { id: id } });

    if (!user) {
      throw new HttpCustomException(404, 'Usuario no encontrado');
    }

    if (user.email === emaila) {
      throw new HttpCustomException(
        400,
        'No se puede cambiar el rol del propio usuario',
      );
    }

    const resultado = await this.repo_es.update(
      { id: id },
      { role: newRole as RoleUser },
    );
    if (resultado.affected === 0) {
      throw new HttpCustomException(404, 'Usuario no encontrado');
    }
    return { message: 'Rol actualizado exitosamente' };
  }

  async delete(id: number) {
    const user = await this.repo_es.findOne({ where: { id: id } });
    if (!user) {
      throw new HttpCustomException(404, 'Usuario no encontrado');
    }
    return this.repo_es.remove(user);
  }
}
