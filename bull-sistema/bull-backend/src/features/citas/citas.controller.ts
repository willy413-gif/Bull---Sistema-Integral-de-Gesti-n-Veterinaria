import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import { CitasService } from './citas.service';
import { registrarCitaDto } from './dto/peticiones.citasl.dto';
import { RoleUser } from '@/common/enums/roles.enum';
import { JwtAccessGuard } from '@/common/guards/jwt-access.guard';
import { Roles } from '@/common/decorators/roles.decorator';
import { RolesGuard } from '@/common/guards/roles.guard';
import { GetUser } from '@/common/decorators/get-user.decorator';
import { JwtPayload } from '@/common/types/jwt-payload.type';

@Controller('citas')
export class CitasController {
  constructor(private readonly citasService: CitasService) {}

  @Get('listar')
  async listarCitas() {
    return this.citasService.findAll();
  }

  @Get('pdf/:id')
  async obtenerCitaPdf(@Param('id') id: number) {
    return this.citasService.findALLPdf(id);
  }

  @Get('estado/:estado')
  async listarCitasPorEstado(@Param('estado') estado: string) {
    return this.citasService.findByEstado(estado);
  }

  @Post('registrar')
  async registrarCita(@Body() cita: registrarCitaDto) {
    return this.citasService.registrarCita(cita);
  }

  @Put('cancelar/:id')
  async cancelarCita(@Param('id') id: number) {
    return this.citasService.cancelarCita(id);
  }

  @Put('actualizar/:id')
  async actualizarCita(
    @Param('id') id: number,
    @Body() cita: Partial<registrarCitaDto>,
  ) {
    return this.citasService.actualizarCita(id, cita);
  }

  @Put('asignar/:id')
  @UseGuards(JwtAccessGuard, RolesGuard)
  @Roles(RoleUser.ADMIN, RoleUser.VETERINARIO)
  async asignarCita(@Param('id') id: number, @GetUser() user: JwtPayload) {
    return this.citasService.asignarCita(id, user);
  }
}
