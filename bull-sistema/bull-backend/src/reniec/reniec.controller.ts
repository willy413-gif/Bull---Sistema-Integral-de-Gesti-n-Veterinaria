import { Controller, Get, Param } from '@nestjs/common';
import { ReniecService } from './reniec.service';
import { ReniecDniDto } from './dto/reniec-response.dto';
import { RucResponseDto } from './dto/ruc-response.dto';

@Controller('reniec')
export class ReniecController {
  constructor(private readonly reniecService: ReniecService) {}

  @Get('consultar-dni/:dni')
  async consultarDni(@Param('dni') dni: string): Promise<ReniecDniDto> {
    return await this.reniecService.consultarDni(dni);
  }

  @Get('consultar-ruc/:ruc')
  async consultarRuc(@Param('ruc') ruc: string): Promise<RucResponseDto> {
    return await this.reniecService.consultarRuc(ruc);
  }
}
