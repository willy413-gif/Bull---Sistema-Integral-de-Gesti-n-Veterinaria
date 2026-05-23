import { Module } from '@nestjs/common';
import { ServicioService } from './servicio.service';
import { ServicioController } from './servicio.controller';
import { Servicio } from './entity/servicio.entity';
import { TypeOrmModule } from '@nestjs/typeorm/dist/typeorm.module';
import { RedisModule } from '@/cache/redis.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Servicio], 'read'),
    TypeOrmModule.forFeature([Servicio], 'write'),
    RedisModule,
  ],
  providers: [ServicioService],
  controllers: [ServicioController],
  exports: [ServicioService],
})
export class ServicioModule {}
