import { Module } from '@nestjs/common';
import { AlmacenService } from './almacen.service';
import { AlmacenController } from './almacen.controller';
import { TypeOrmModule } from '@nestjs/typeorm/dist/typeorm.module';
import { RedisModule } from '@/cache/redis.module';
import { Almacen } from './entity/almacen.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Almacen], 'read'),
    TypeOrmModule.forFeature([Almacen], 'write'),
    RedisModule,
  ],
  providers: [AlmacenService],
  controllers: [AlmacenController],
  exports: [AlmacenService],
})
export class AlmacenModule {}
