import { Body, Controller, Get, Param, Post, Put } from '@nestjs/common';
import { crearAlmacen } from './dto/peticiones.historial.dto';
import { HistorialService } from './historial.service';

@Controller('historial')
export class HistorialController {
  constructor(private readonly historialService: HistorialService) {}

  @Get('paciente/:pacienteId')
  async findByPaciente(@Param('pacienteId') pacienteId: number) {
    return this.historialService.findByPaciente(pacienteId);
  }

  @Post('crear')
  async crearHistorial(@Body() crearHistorialDto: crearAlmacen) {
    return this.historialService.crearHistorial(crearHistorialDto);
  }

  @Put('actualizar/:id')
  async updateHistorial(
    @Param('id') id: number,
    @Body('codigo') codigo: string,
  ) {
    return this.historialService.updateHistorial(id, codigo);
  }
}
