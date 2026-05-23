import { Module } from '@nestjs/common';
import { TipoRazaModule } from './tipo-raza/tipo-raza.module';
import { PacienteService } from './paciente.service';
import { PacienteController } from './paciente.controller';
import { TipoAnimal } from './tipo-paciente/entity/tipoAnimal.entity';
import { Paciente } from './entity/paciente.entity';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
  imports: [
    TipoAnimal,
    TipoRazaModule,
    TypeOrmModule.forFeature([Paciente], 'read'),
    TypeOrmModule.forFeature([Paciente], 'write'),
  ],
  providers: [PacienteService],
  controllers: [PacienteController],
})
export class PacienteModule {}
