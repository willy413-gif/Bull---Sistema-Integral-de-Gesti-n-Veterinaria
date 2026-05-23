import { Module } from '@nestjs/common';
import { TipoAnimalService } from './tipo-animal.service';
import { TipoAnimal } from './entity/tipoAnimal.entity';
import { TypeOrmModule } from '@nestjs/typeorm/dist/typeorm.module';
import { TipoAnimalController } from './tipo-animal.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([TipoAnimal], 'read'),
    TypeOrmModule.forFeature([TipoAnimal], 'write'),
  ],
  providers: [TipoAnimalService],
  exports: [TipoAnimalService],
  controllers: [TipoAnimalController],
})
export class TipoAnimalModule {}
