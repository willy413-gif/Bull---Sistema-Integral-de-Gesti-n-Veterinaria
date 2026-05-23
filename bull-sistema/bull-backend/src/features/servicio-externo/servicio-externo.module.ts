import { Module } from '@nestjs/common';
import { ServicioExternoController } from './servicio-externo.controller';
import { ServicioExternoService } from './servicio-externo.service';
import { TypeOrmModule } from '@nestjs/typeorm/dist/typeorm.module';
import { ServicioExterno } from './entity/serviciocExterno.entity';
import { RedisModule } from '@/cache/redis.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([ServicioExterno], 'read'),
    TypeOrmModule.forFeature([ServicioExterno], 'write'),
    RedisModule,
  ],
  controllers: [ServicioExternoController],
  providers: [ServicioExternoService],
  exports: [ServicioExternoService],
})
export class ServicioExternoModule {}
