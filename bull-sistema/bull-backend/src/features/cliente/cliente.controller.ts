import { Body, Controller, Get, Param, Post, Put } from '@nestjs/common';
import { ClienteService } from './cliente.service';
import { RegistrarClienteDto } from './dto/request.clienter.dto';
import { tipoDocumento } from '@/common/enums/tipos.enum';

@Controller('cliente')
export class ClienteController {
  constructor(private readonly clienteService: ClienteService) {}

  @Get('listar')
  async listarClientes() {
    return this.clienteService.findAll();
  }

  @Get('buscar/:id')
  async obtenerClientePorId(@Param('id') id: number) {
    return this.clienteService.findById(id);
  }

  @Get('buscar-doc/:docIdentidad/:tipoDoc')
  async obtenerClientePorDoc(
    @Param('docIdentidad') docIdentidad: string,
    @Param('tipoDoc') tipoDoc: tipoDocumento,
  ) {
    return this.clienteService.findByIdentidadAndTipoDoc(docIdentidad, tipoDoc);
  }

  @Post('registrar')
  async registrarCliente(@Body() data: RegistrarClienteDto) {
    return this.clienteService.createCliente(data);
  }

  @Put('actualizar/:id')
  async actualizarCliente(
    @Param('id') id: number,
    @Body() data: Partial<RegistrarClienteDto>,
  ) {
    return this.clienteService.updateCliente(id, data);
  }

  @Put('actualizar-estado/:id/:estado')
  async actualizarEstado(
    @Param('id') id: number,
    @Param('estado') estado: string,
  ) {
    return this.clienteService.updateStatus(id, estado);
  }
}
