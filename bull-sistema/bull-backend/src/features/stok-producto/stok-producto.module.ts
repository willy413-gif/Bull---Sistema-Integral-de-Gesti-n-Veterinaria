import { Module } from '@nestjs/common';
import { StokProductoService } from './stok-producto.service';
import { Stock } from './entity/stock.entity';
import { TypeOrmModule } from '@nestjs/typeorm/dist/typeorm.module';
import { RedisModule } from '@/cache/redis.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Stock], 'read'),
    TypeOrmModule.forFeature([Stock], 'write'),
    RedisModule,
  ],
  providers: [StokProductoService],
})
export class StokProductoModule {}
