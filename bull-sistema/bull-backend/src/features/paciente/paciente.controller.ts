import { Body, Controller, Get, Param, Post, Put } from '@nestjs/common';
import { PacienteService } from './paciente.service';
import { crearPacienteDto } from './dto/peticiones.pacientes.dto';

@Controller('paciente')
export class PacienteController {
  constructor(private readonly pacienteService: PacienteService) {}

  @Get('listar')
  async listarPacientes() {
    return this.pacienteService.findAll();
  }

  @Get(':id')
  async obtenerPaciente(@Param('id') id: number) {
    return this.pacienteService.findOne(id);
  }

  @Post('registrar')
  async registrarPaciente(@Body() pacienteDto: crearPacienteDto) {
    return this.pacienteService.crearPaciente(pacienteDto);
  }

  @Put('actualizar/:id')
  async actualizarPaciente(
    @Param('id') id: number,
    @Body() pacienteDto: Partial<crearPacienteDto>,
  ) {
    return this.pacienteService.updatePaciente(id, pacienteDto);
  }
}
