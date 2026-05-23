import { Controller, Get, Param, Post, Put, Body } from '@nestjs/common';
import { ServicioService } from './servicio.service';
import { registrarServicoDto } from './dto/request.servicio.dto';

@Controller('servicio')
export class ServicioController {
  constructor(private ServicioService: ServicioService) {}

  @Get('listar')
  async listar() {
    return this.ServicioService.findAll();
  }

  @Get('buscar/:id')
  async obtenerPorId(@Param('id') id: number) {
    return this.ServicioService.findById(id);
  }

  @Post('registrar')
  async registrarServicio(@Body() data: registrarServicoDto) {
    return this.ServicioService.createServicio(data);
  }

  @Put('actualizar/:id')
  async actualizarServicio(
    @Param('id') id: number,
    @Body() data: registrarServicoDto,
  ) {
    return this.ServicioService.updateServicio(id, data);
  }

  @Put('actualizar-estado/:id/:estado')
  async actualizarEstado(
    @Param('id') id: number,
    @Param('estado') estado: string,
  ) {
    return this.ServicioService.updateStatus(id, estado);
  }
}
