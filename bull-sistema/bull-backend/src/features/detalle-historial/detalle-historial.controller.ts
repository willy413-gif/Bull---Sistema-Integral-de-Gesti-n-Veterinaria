import { Body, Controller, Get, Param, Put } from '@nestjs/common';
import { DetalleHistorialService } from './detalle-historial.service';
import { listarDetalleHistorialDto } from './dto/respuestas.detalleHistorial.dto';

@Controller('detalle-historial')
export class DetalleHistorialController {
  constructor(
    private readonly detalleHistorialService: DetalleHistorialService,
  ) {}

  @Get(':id')
  async findById(@Param('id') id: number): Promise<listarDetalleHistorialDto> {
    return this.detalleHistorialService.findById(id);
  }

  @Put('procesar/:id')
  async actualizarDetalleHistorial(
    @Param('id') id: number,
    @Body() body: { receta: string },
  ): Promise<{ mensaje: string }> {
    return this.detalleHistorialService.ActualizarDetalleHistorial(
      id,
      body.receta,
    );
  }
}
