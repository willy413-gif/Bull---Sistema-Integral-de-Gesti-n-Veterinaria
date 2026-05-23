import { forwardRef, Module } from '@nestjs/common';
import { DetalleVentaService } from './detalle-venta.service';
import { DetalleVentaController } from './detalle-venta.controller';
import { DetalleVenta } from './entity/detalleVenta.entity';
import { TypeOrmModule } from '@nestjs/typeorm/dist/typeorm.module';
import { RedisModule } from '@/cache/redis.module';
import { ProductoModule } from '../producto/producto.module';
import { ServicioModule } from '../servicio/servicio.module';
import { VentaModule } from '../venta/venta.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([DetalleVenta], 'read'),
    TypeOrmModule.forFeature([DetalleVenta], 'write'),
    RedisModule,
    ProductoModule,
    forwardRef(() => VentaModule),
    ServicioModule,
  ],
  providers: [DetalleVentaService],
  controllers: [DetalleVentaController],
  exports: [DetalleVentaService],
})
export class DetalleVentaModule {}
