import { Module } from '@nestjs/common';
import { TipoRazaService } from './tipo-raza.service';
import { Raza } from './entity/raza.entity';
import { TypeOrmModule } from '@nestjs/typeorm/dist/typeorm.module';
import { TipoRazaController } from './tipo-raza.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([Raza], 'read'),
    TypeOrmModule.forFeature([Raza], 'write'),
  ],
  providers: [TipoRazaService],
  controllers: [TipoRazaController],
})
export class TipoRazaModule {}
