import { Module } from '@nestjs/common';
import { ProveedorService } from './proveedor.service';
import { ProveedorController } from './proveedor.controller';
import { Proveedor } from './entity/proveedor.entity';
import { TypeOrmModule } from '@nestjs/typeorm/dist/typeorm.module';
import { RedisModule } from '@/cache/redis.module';
import { ReniecModule } from '@/reniec/reniec.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Proveedor], 'read'),
    TypeOrmModule.forFeature([Proveedor], 'write'),
    RedisModule,
    ReniecModule,
  ],
  providers: [ProveedorService],
  controllers: [ProveedorController],
  exports: [ProveedorService],
})
export class ProveedorModule {}
