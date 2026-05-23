import { Body, Controller, Get, Param, Post, Put } from '@nestjs/common';
import { ServicioExternoService } from './servicio-externo.service';
import { RegistrarServicioExternoDto } from './dto/request.producto.dto';

@Controller('servicio-externo')
export class ServicioExternoController {
  constructor(private servicioExternoService: ServicioExternoService) {}

  @Get('listar')
  public listarServiciosExternos() {
    return this.servicioExternoService.findAll();
  }

  @Post('registrar')
  public registrarServicioExterno(
    @Body() servicioData: RegistrarServicioExternoDto,
  ) {
    return this.servicioExternoService.create(servicioData);
  }

  @Put('actualizar/:id')
  public actualizarServicioExterno(
    @Param('id') id: number,
    @Body() servicioData: Partial<RegistrarServicioExternoDto>,
  ) {
    return this.servicioExternoService.update(id, servicioData);
  }
}
