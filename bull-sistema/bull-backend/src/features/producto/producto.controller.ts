/* eslint-disable @typescript-eslint/no-unsafe-return */
import { Body, Controller, Get, Param, Post, Put } from '@nestjs/common';
import { ProductoService } from './producto.service';
import { RegistrarProductoDto } from './dto/request.producto.dto';

@Controller('producto')
export class ProductoController {
  constructor(private readonly productoService: ProductoService) {}

  @Get('listar')
  async findAllProductos() {
    return this.productoService.listarProducto();
  }

  @Get('buscar/:id')
  async findProductoById(@Param('id') id: number) {
    return this.productoService.findById(id);
  }

  @Post('registrar')
  async create(@Body() productoData: RegistrarProductoDto) {
    return this.productoService.createProducto(productoData);
  }

  @Put('actualizar/:id')
  async updateProducto(
    @Param('id') id: number,
    @Body() productoData: RegistrarProductoDto,
  ) {
    return this.productoService.updateProducto(id, productoData);
  }

  @Put('actualizar/estado/:id/:estado')
  async updateEstado(@Param('id') id: number, @Param('estado') estado: string) {
    return this.productoService.updateStatus(id, estado);
  }
}
