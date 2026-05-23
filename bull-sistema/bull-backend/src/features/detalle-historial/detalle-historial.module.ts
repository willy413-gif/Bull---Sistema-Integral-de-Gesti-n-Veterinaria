import { Module } from '@nestjs/common';
import { DetalleHistorialService } from './detalle-historial.service';
import { DetalleHistorialController } from './detalle-historial.controller';
import { DetalleHistorial } from './entity/detalleHistorial.entity';
import { TypeOrmModule } from '@nestjs/typeorm/dist/typeorm.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([DetalleHistorial], 'read'),
    TypeOrmModule.forFeature([DetalleHistorial], 'write'),
  ],
  providers: [DetalleHistorialService],
  controllers: [DetalleHistorialController],
  exports: [DetalleHistorialService],
})
export class DetalleHistorialModule {}
