import { Module } from '@nestjs/common';
import { DiagnosticoService } from './diagnotico.service';
import { Diagnostico } from './entity/detalleVenta.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DiagnosticoController } from './diagnostico.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([Diagnostico], 'read'),
    TypeOrmModule.forFeature([Diagnostico], 'write'),
  ],
  providers: [DiagnosticoService],
  controllers: [DiagnosticoController],
})
export class DiagnosticoModule {}
