import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import { TratamientosService } from './tratamientos.service';
import { CrearTratamientoDto } from './dto/peticiones.tratamiento.dto';
import { JwtAccessGuard } from '@/common/guards/jwt-access.guard';
import { RolesGuard } from '@/common/guards/roles.guard';
import { RoleUser } from '@/common/enums/roles.enum';
import { Roles } from '@/common/decorators/roles.decorator';
import { JwtPayload } from '@/common/types/jwt-payload.type';
import { GetUser } from '@/common/decorators/get-user.decorator';

@Controller('tratamientos')
export class TratamientosController {
  constructor(private readonly tratamientosService: TratamientosService) {}

  @Get('historial/:codigo')
  async findAllByHistorial(@Param('codigo') codigo: string) {
    return this.tratamientosService.findAllByHistorial(codigo);
  }

  @Get('detalle/:id')
  async findByDetalle(@Param('id') id: number) {
    return this.tratamientosService.findByDetalle(id);
  }

  @Post('registrar')
  async createTratamiento(@Body() body: CrearTratamientoDto) {
    return this.tratamientosService.createTratamiento(body);
  }

  @Put('cancelar/:id')
  @UseGuards(JwtAccessGuard, RolesGuard)
  @Roles(RoleUser.VETERINARIO, RoleUser.ADMIN)
  async cancelarTratamiento(
    @GetUser() user: JwtPayload,
    @Param('id') id: number,
  ) {
    return this.tratamientosService.cancelarTratamiento(id, user);
  }

  @Put('finalizar/:id')
  @UseGuards(JwtAccessGuard, RolesGuard)
  @Roles(RoleUser.VETERINARIO, RoleUser.ADMIN)
  async finalizarTratamiento(
    @GetUser() user: JwtPayload,
    @Param('id') id: number,
  ) {
    return this.tratamientosService.completarTratamiento(id, user);
  }
}
