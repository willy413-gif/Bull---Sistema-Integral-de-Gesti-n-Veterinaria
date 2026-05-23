import { Module } from '@nestjs/common';
import { CitasService } from './citas.service';
import { CitasController } from './citas.controller';
import { Cita } from './entity/citas.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DetalleHistorialModule } from '../detalle-historial/detalle-historial.module';
import { HistorialModule } from '../historial/historial.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Cita], 'read'),
    TypeOrmModule.forFeature([Cita], 'write'),
    DetalleHistorialModule,
    HistorialModule,
  ],
  providers: [CitasService],
  controllers: [CitasController],
})
export class CitasModule {}
