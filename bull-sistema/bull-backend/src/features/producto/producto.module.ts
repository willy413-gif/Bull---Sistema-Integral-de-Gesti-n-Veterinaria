import { Module } from '@nestjs/common';
import { ProductoController } from './producto.controller';
import { ProductoService } from './producto.service';
import { Producto } from './entity/producto.entity';
import { Stock } from '@/features/stok-producto/entity/stock.entity';
import { TypeOrmModule } from '@nestjs/typeorm/dist/typeorm.module';
import { RedisModule } from '@/cache/redis.module';
import { AlmacenModule } from '../almacen/almacen.module';
import { StokProductoModule } from '../stok-producto/stok-producto.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Producto], 'read'),
    TypeOrmModule.forFeature([Producto], 'write'),
    TypeOrmModule.forFeature([Stock], 'read'),
    TypeOrmModule.forFeature([Stock], 'write'),
    RedisModule,
    AlmacenModule,
    StokProductoModule,
  ],
  controllers: [ProductoController],
  providers: [ProductoService],
  exports: [ProductoService],
})
export class ProductoModule {}
