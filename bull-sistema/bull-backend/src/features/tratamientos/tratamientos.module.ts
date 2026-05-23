import { Module } from '@nestjs/common';
import { TratamientosController } from './tratamientos.controller';
import { TratamientosService } from './tratamientos.service';
import { Tratamiento } from './entity/tratamiento.entity';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
  imports: [
    TypeOrmModule.forFeature([Tratamiento], 'read'),
    TypeOrmModule.forFeature([Tratamiento], 'write'),
  ],
  controllers: [TratamientosController],
  providers: [TratamientosService],
})
export class TratamientosModule {}
