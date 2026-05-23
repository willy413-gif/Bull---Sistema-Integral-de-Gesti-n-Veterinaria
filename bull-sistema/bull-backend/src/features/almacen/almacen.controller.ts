/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-return */
import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import { AlmacenService } from './almacen.service';
import { JwtAccessGuard } from '@/common/guards/jwt-access.guard';
import { crearAlmacen } from './dto/peticionesAlmacen.dto';

@Controller('almacen')
export class AlmacenController {
  constructor(private readonly almacenService: AlmacenService) {}

  @Get('listar')
  @UseGuards(JwtAccessGuard)
  listarAlmacenes() {
    return this.almacenService.findAll();
  }

  @Get('detalle/:id')
  @UseGuards(JwtAccessGuard)
  detalleAlmacen(@Param('id') id: number) {
    return this.almacenService.findAlmacenConProductos(id);
  }

  @Post('Registrar')
  @UseGuards(JwtAccessGuard)
  crearAlmacen(@Body() body: crearAlmacen) {
    return this.almacenService.create(body);
  }

  @Put('updateStatus/:id/:nuevoEstado')
  @UseGuards(JwtAccessGuard)
  cambiarEstadoAlmacen(
    @Param('id') id: number,
    @Param('nuevoEstado') nuevoEstado: string,
  ) {
    return this.almacenService.updateEstado(id, nuevoEstado);
  }

  @Put('update/:id')
  @UseGuards(JwtAccessGuard)
  actualizarAlmacen(
    @Param('id') id: number,
    @Body() body: Partial<crearAlmacen>,
  ) {
    return this.almacenService.update(id, body);
  }
}
