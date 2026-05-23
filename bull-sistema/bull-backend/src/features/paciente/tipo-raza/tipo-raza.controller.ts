import { Body, Controller, Get, Param, Post, Put } from '@nestjs/common';
import { TipoRazaService } from './tipo-raza.service';
import { crearRazaDto } from './dto/peticion.rza.dto';

@Controller('tipo-raza')
export class TipoRazaController {
  constructor(private readonly tipoRazaService: TipoRazaService) {}

  @Get('listar/:tipoAnimalId')
  async listaPorTipoAnimal(@Param('tipoAnimalId') tipoAnimalId: number) {
    return this.tipoRazaService.listaPorTipoAnimal(tipoAnimalId);
  }

  @Post('registrar')
  async registrarRaza(@Body() raza: crearRazaDto) {
    return this.tipoRazaService.registrarRaza(raza);
  }

  @Put('actualizar/:id')
  async updateRaza(
    @Param('id') id: number,
    @Body() raza: Partial<crearRazaDto>,
  ) {
    return this.tipoRazaService.updateRaza(id, raza);
  }
}
