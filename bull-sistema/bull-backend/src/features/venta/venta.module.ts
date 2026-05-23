import { forwardRef, Module } from '@nestjs/common';
import { VentaService } from './venta.service';
import { VentaController } from './venta.controller';
import { Venta } from './entity/venta.entity';
import { TypeOrmModule } from '@nestjs/typeorm/dist/typeorm.module';
import { RedisModule } from '@/cache/redis.module';
import { ClienteModule } from '../cliente/cliente.module';
import { DetalleVentaModule } from '../detalle-venta/detalle-venta.module';
import { EmployeeModule } from '../employee/employee.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Venta], 'read'),
    TypeOrmModule.forFeature([Venta], 'write'),
    RedisModule,
    ClienteModule,
    EmployeeModule,
    forwardRef(() => DetalleVentaModule),
  ],
  providers: [VentaService],
  controllers: [VentaController],
})
export class VentaModule {}
