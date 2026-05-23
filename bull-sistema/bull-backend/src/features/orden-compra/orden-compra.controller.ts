import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import { OrdenCompraService } from './orden-compra.service';
import {
  ActualizarCompraDto,
  CrearOrdenCompraDto,
} from './dto/peticones.ordenCompra.dto';
import { RolesGuard } from '@/common/guards/roles.guard';
import { JwtAccessGuard } from '@/common/guards/jwt-access.guard';
import { RoleUser } from '@/common/enums/roles.enum';
import { Roles } from '@/common/decorators/roles.decorator';
import { GetUser } from '@/common/decorators/get-user.decorator';
import { JwtPayload } from '@/common/types/jwt-payload.type';

@Controller('orden-compra')
export class OrdenCompraController {
  constructor(private readonly ordenCompraService: OrdenCompraService) {}

  @Get('listar')
  async obtenerOrdenesCompra() {
    return this.ordenCompraService.obtenerOrdenesCompra();
  }

  @Get('obtener/:id')
  async obtenerOrdenCompraPorId(@Param('id') id: number) {
    return this.ordenCompraService.obtenerOrdenPorId(id);
  }

  @Get('pdf/:id')
  async obtenerOrdenCompraPdf(@Param('id') id: number) {
    return this.ordenCompraService.findAllPdf(id);
  }

  @Get('pdf/me/:id')
  @UseGuards(JwtAccessGuard, RolesGuard)
  @Roles(RoleUser.ADMIN, RoleUser.RECEPCIONISTA)
  async obtenerOrdenCompraMePdf(
    @Param('id') id: number,
    @GetUser() user: JwtPayload,
  ) {
    return this.ordenCompraService.findMePdf(id, parseInt(user.sub));
  }

  @Get('presupuesto/disponible/:id')
  async obtenerPresupuestoDisponible(@Param('id') id: number) {
    return this.ordenCompraService.presupuestoDisponible(id);
  }

  @Post('crear')
  async crearOrdenCompra(@Body() dto: CrearOrdenCompraDto) {
    return this.ordenCompraService.crearOrdenCompra(dto);
  }

  @Put('actualizar/:id')
  async actualizarOrdenCompra(
    @Param('id') id: number,
    @Body() dto: ActualizarCompraDto,
  ) {
    return this.ordenCompraService.actualizarOrdenCompra(id, dto);
  }

  @Put('cancelar/:id')
  async cancelarOrdenCompra(@Param('id') id: number) {
    return this.ordenCompraService.cancelarOrdenCompra(id);
  }

  @Put('completar/:id')
  async completarOrdenCompra(@Param('id') id: number) {
    return this.ordenCompraService.completarOrdenCompra(id);
  }
}
