import { Module } from '@nestjs/common';
import { ClienteService } from './cliente.service';
import { ClienteController } from './cliente.controller';
import { Cliente } from './entity/cliente.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RedisModule } from '@/cache/redis.module';
import { ReniecModule } from '@/reniec/reniec.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Cliente], 'read'),
    TypeOrmModule.forFeature([Cliente], 'write'),
    RedisModule,
    ReniecModule,
  ],
  providers: [ClienteService],
  controllers: [ClienteController],
  exports: [ClienteService],
})
export class ClienteModule {}
