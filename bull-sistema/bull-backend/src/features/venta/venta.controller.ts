import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { VentaService } from './venta.service';
import {
  RegistrarVentaDto,
  RegistrarVentaRapidaDto,
} from './dto/peticones.venta.dto';
import { JwtAccessGuard } from '@/common/guards/jwt-access.guard';
import { RolesGuard } from '@/common/guards/roles.guard';
import { RoleUser } from '@/common/enums/roles.enum';
import { Roles } from '@/common/decorators/roles.decorator';
import { GetUser } from '@/common/decorators/get-user.decorator';
import { JwtPayload } from '@/common/types/jwt-payload.type';
import { tipoComprobante } from '@/common/enums/tipos.enum';

@Controller('venta')
export class VentaController {
  constructor(private VentaService: VentaService) {}

  @Get('listar')
  async listarVentas() {
    return this.VentaService.findAll();
  }

  @Get('numero/:tipo')
  async obtenerNumero(@Param('tipo') tipo: string) {
    return this.VentaService.rellenarNumero(tipo as tipoComprobante);
  }

  @Post('registrar')
  @UseGuards(JwtAccessGuard, RolesGuard)
  @Roles(RoleUser.ADMIN, RoleUser.RECEPCIONISTA)
  async registrarVenta(
    @Body() crearVentaDto: RegistrarVentaDto,
    @GetUser() user: JwtPayload,
  ) {
    return this.VentaService.registrarVenta(crearVentaDto, parseInt(user.sub));
  }

  @Post('registrar-rapida')
  @UseGuards(JwtAccessGuard, RolesGuard)
  @Roles(RoleUser.ADMIN, RoleUser.RECEPCIONISTA)
  async registrarVentaRapida(
    @Body() crearVentaDto: RegistrarVentaRapidaDto,
    @GetUser() user: JwtPayload,
  ) {
    return this.VentaService.registrarVentaRapida(
      crearVentaDto,
      parseInt(user.sub),
    );
  }

  @Get('pdf/:id')
  async generarPdf(@Param('id') id: number) {
    return this.VentaService.findALLPdf(id);
  }
}
