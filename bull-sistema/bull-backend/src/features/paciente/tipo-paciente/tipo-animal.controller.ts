import { Body, Controller, Get, Param, Post, Put } from '@nestjs/common';
import { TipoAnimalService } from './tipo-animal.service';
import { TipoAnimal } from './entity/tipoAnimal.entity';

@Controller('tipo-animal')
export class TipoAnimalController {
  constructor(private readonly tipoAnimalService: TipoAnimalService) {}

  @Get('listar')
  async listarTipoAnimales() {
    return this.tipoAnimalService.listarTipoAnimales();
  }

  @Post('registrar')
  async registrarTipoAnimal(@Body() tipoAnimal: TipoAnimal) {
    return this.tipoAnimalService.registrarTipoAnimal(tipoAnimal);
  }

  @Put('actualizar/:id')
  async updateTipoAnimal(
    @Param('id') id: number,
    @Body() body: { nombre: string },
  ) {
    return this.tipoAnimalService.updateTipoAnimal(id, body.nombre);
  }
}
