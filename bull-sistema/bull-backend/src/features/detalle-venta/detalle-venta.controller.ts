import { Controller, Get, Param, ParseIntPipe, Put } from '@nestjs/common';
import { DetalleVentaService } from './detalle-venta.service';
import { DetalleVentaListDto } from './dto/response.detalleVenta.dto';

@Controller('detalle-venta')
export class DetalleVentaController {
  constructor(private readonly detalleVentaService: DetalleVentaService) {}

  @Get('venta/:ventaId')
  async listarDetallesPorVenta(
    @Param('ventaId', ParseIntPipe) ventaId: number,
  ): Promise<DetalleVentaListDto[]> {
    return this.detalleVentaService.listarDetallesPorVenta(ventaId);
  }

  @Put('cancelar/:detalleId')
  async cancelarDetalleVenta(
    @Param('detalleId', ParseIntPipe) detalleId: number,
  ): Promise<{ mensaje: string }> {
    return this.detalleVentaService.cancelarDetallesPorVenta(detalleId);
  }
}
