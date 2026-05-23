import { Body, Controller, Param, Post, Put, UseGuards } from '@nestjs/common';
import { DiagnosticoService } from './diagnotico.service';
import { agregarDettalleVentaDto } from './dto/peticones.diagnostico.dto';
import { GetUser } from '@/common/decorators/get-user.decorator';
import { Roles } from '@/common/decorators/roles.decorator';
import { RoleUser } from '@/common/enums/roles.enum';
import { JwtAccessGuard } from '@/common/guards/jwt-access.guard';
import { RolesGuard } from '@/common/guards/roles.guard';
import { JwtPayload } from '@/common/types/jwt-payload.type';

@Controller('diagnostico')
export class DiagnosticoController {
  constructor(private diagnosticoService: DiagnosticoService) {}

  @Post('registrar/:detalleId')
  async crearDiagnostico(
    @Param('detalleId') detalleId: number,
    @Body()
    data: agregarDettalleVentaDto,
  ): Promise<{ mensaje: string }> {
    return this.diagnosticoService.crearDiagnostico(detalleId, data);
  }

  @Put('editar/:Id')
  @UseGuards(JwtAccessGuard, RolesGuard)
  @Roles(RoleUser.ADMIN, RoleUser.VETERINARIO)
  async editarDiagnostico(
    @Param('Id') Iddetalle: number,
    @Body()
    data: Partial<agregarDettalleVentaDto>,
    @GetUser() user: JwtPayload,
  ): Promise<{ mensaje: string }> {
    return this.diagnosticoService.editarDiagnostico(Iddetalle, data, user);
  }
}
