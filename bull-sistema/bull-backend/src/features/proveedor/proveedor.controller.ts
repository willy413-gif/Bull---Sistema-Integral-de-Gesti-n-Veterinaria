import { Body, Controller, Get, Param, Post, Put } from '@nestjs/common';
import { ProveedorService } from './proveedor.service';
import { RegistraProvedorDto } from './dto/request.proveedor.dto';

@Controller('proveedor')
export class ProveedorController {
  constructor(private proveedorService: ProveedorService) {}

  @Get('listar')
  listarProveedores() {
    return this.proveedorService.findAll();
  }

  @Get('buscar/:id')
  obtenerProveedorPorId(@Param('id') id: number) {
    return this.proveedorService.findById(id);
  }

  @Post('registrar')
  async crearProveedor(@Body() proveedorData: RegistraProvedorDto) {
    return this.proveedorService.create(proveedorData);
  }

  @Put('actualizar-estado/:id/:nuevoEstado')
  async actualizarEstadoProveedor(
    @Param('id') id: number,
    @Param('nuevoEstado') nuevoEstado: string,
  ) {
    return this.proveedorService.updateEstado(id, nuevoEstado);
  }

  @Put('actualizar/:id')
  async actualizarProveedor(
    @Param('id') id: number,
    @Body() proveedorData: Partial<RegistraProvedorDto>,
  ) {
    return this.proveedorService.update(id, proveedorData);
  }
}
