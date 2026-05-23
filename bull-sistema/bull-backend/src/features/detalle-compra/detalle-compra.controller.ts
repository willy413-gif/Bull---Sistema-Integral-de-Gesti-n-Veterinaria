import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Put,
  UseGuards,
} from '@nestjs/common';
import { DetalleCompraService } from './detalle-compra.service';
import {
  AgregarDetalleAOrdenDto,
  ProcesarDetalleCompraDto,
} from './dto/peticones.detalleCompra.dto';
import { JwtAccessGuard } from '@/common/guards/jwt-access.guard';
import { JwtPayload } from '@/common/types/jwt-payload.type';
import { GetUser } from '@/common/decorators/get-user.decorator';

@Controller('detalle-compra')
export class DetalleCompraController {
  constructor(private readonly detalleCompraService: DetalleCompraService) {}

  @Get('listar/:id')
  getDetalleCompra(@Param('id') id: number) {
    return this.detalleCompraService.obtenerDetallesConItems(id);
  }

  @Get('listar/asignados/:ordenId/me')
  @UseGuards(JwtAccessGuard)
  listarDetallesAsignados(
    @Param('ordenId') ordenId: number,
    @GetUser() user: JwtPayload,
  ) {
    return this.detalleCompraService.obtenerDetallesAndAsignadas(
      ordenId,
      parseInt(user.sub),
    );
  }

  @Put('asignar-encargado/:id/me')
  @UseGuards(JwtAccessGuard)
  asignameEncargado(@Param('id') id: number, @GetUser() user: JwtPayload) {
    return this.detalleCompraService.AsignarEncargadoDetalleCompra(
      id,
      parseInt(user.sub),
    );
  }

  @Put('asignar/:detalleId/:encargadoId')
  asignarDetalleCompra(
    @Param('detalleId') detalleId: number,
    @Param('encargadoId') encargadoId: number,
  ) {
    return this.detalleCompraService.AsignarEncargadoDetalleCompra(
      detalleId,
      encargadoId,
    );
  }

  @Put('desasignar/:id')
  desasignarDetalleCompra(@Param('id') id: number) {
    return this.detalleCompraService.desasignarDetalleCompra(id);
  }

  @Put('procesar/:id')
  procesarDetalleCompra(
    @Param('id') id: number,
    @Body() body: ProcesarDetalleCompraDto,
  ) {
    return this.detalleCompraService.procesarDetalleCompra(id, body);
  }

  @Put('actualizar/:id')
  actualizarDetalleCompra(
    @Param('id') id: number,
    @Body() body: Partial<AgregarDetalleAOrdenDto>,
  ) {
    return this.detalleCompraService.actualizarDetalle(id, body);
  }

  @Put('cancelar/:id')
  cancelarDetalleCompra(@Param('id') id: number) {
    return this.detalleCompraService.cancelarDetalle(id);
  }

  @Delete('eliminar/:id')
  eliminarDetalleCompra(@Param('id') id: number) {
    return this.detalleCompraService.eliminarDetalleCompra(id);
  }
}
