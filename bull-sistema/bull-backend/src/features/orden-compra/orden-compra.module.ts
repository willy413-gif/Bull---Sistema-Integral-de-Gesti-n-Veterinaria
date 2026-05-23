import { Module, forwardRef } from '@nestjs/common';
import { OrdenCompraService } from './orden-compra.service';
import { OrdenCompraController } from './orden-compra.controller';
import { OrdenCompra } from './entity/ordenCompra.entity';
import { TypeOrmModule } from '@nestjs/typeorm/dist/typeorm.module';
import { RedisModule } from '@/cache/redis.module';
import { DetalleCompraModule } from '../detalle-compra/detalle-compra.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([OrdenCompra], 'read'),
    TypeOrmModule.forFeature([OrdenCompra], 'write'),
    RedisModule,
    forwardRef(() => DetalleCompraModule),
  ],
  providers: [OrdenCompraService],
  controllers: [OrdenCompraController],
  exports: [OrdenCompraService],
})
export class OrdenCompraModule {}
