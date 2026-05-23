/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-argument */
import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import {
  DashboardVeterinarioDto,
  DashboardAdminDto,
  ListarEmpleadoDto,
  ResumenEmpleadoDto,
} from './dto/response.empleado.dto';
import { EmployeeService } from './employee.service';
import {
  ActualizaPerfilDto,
  RegistraEmpleadoDto,
} from './dto/request.empelado.dto';
import { GetUser } from '@/common/decorators/get-user.decorator';
import { JwtPayload } from '@/common/types/jwt-payload.type';
import { JwtAccessGuard } from '@/common/guards/jwt-access.guard';
import { RolesGuard } from '@/common/guards/roles.guard';
import { Roles } from '@/common/decorators/roles.decorator';
import { RoleUser } from '@/common/enums/roles.enum';

@Controller('employee')
export class EmployeeController {
  constructor(private readonly employeeService: EmployeeService) {}

  @Get('listar')
  @UseGuards(JwtAccessGuard)
  @Roles(RoleUser.ADMIN)
  async findAll(): Promise<ListarEmpleadoDto[]> {
    return this.employeeService.findByAll();
  }

  @Get('dashboard/recepcionista/:fechaInicio/:fechaFin')
  @UseGuards(JwtAccessGuard, RolesGuard)
  @Roles(RoleUser.ADMIN, RoleUser.RECEPCIONISTA)
  async getDashboard(
    @GetUser() user: JwtPayload,
    @Param('fechaInicio') fechaInicio: string,
    @Param('fechaFin') fechaFin: string,
  ) {
    const inicio = new Date(fechaInicio);
    const fin = new Date(fechaFin);
    return this.employeeService.DashBoardRescepcionista(
      inicio,
      fin,
      parseInt(user.sub),
    );
  }

  @Get('dashboard/veterinario/:fechaInicio/:fechaFin')
  @UseGuards(JwtAccessGuard, RolesGuard)
  @Roles(RoleUser.VETERINARIO)
  async getDashboardVeterinario(
    @GetUser() user: JwtPayload,
    @Param('fechaInicio') fechaInicio: string,
    @Param('fechaFin') fechaFin: string,
  ): Promise<DashboardVeterinarioDto> {
    const inicio = new Date(fechaInicio);
    const fin = new Date(fechaFin);
    return this.employeeService.DashBoardVeterinario(
      inicio,
      fin,
      parseInt(user.sub),
    );
  }

  @Get('dashboard/admin/:fechaInicio/:fechaFin')
  @UseGuards(JwtAccessGuard, RolesGuard)
  @Roles(RoleUser.ADMIN)
  async getDashboardAdmin(
    @GetUser() user: JwtPayload,
    @Param('fechaInicio') fechaInicio: string,
    @Param('fechaFin') fechaFin: string,
  ): Promise<DashboardAdminDto> {
    const inicio = new Date(fechaInicio);
    const fin = new Date(fechaFin);
    return this.employeeService.DashBoardAdmin(inicio, fin, parseInt(user.sub));
  }

  @Get('me')
  @UseGuards(JwtAccessGuard, RolesGuard)
  @Roles(RoleUser.ADMIN, RoleUser.RECEPCIONISTA, RoleUser.VETERINARIO)
  async findByUserId(@GetUser() user: JwtPayload): Promise<ListarEmpleadoDto> {
    return this.employeeService.findByUserId(parseInt(user.sub));
  }

  @Get('resumen/me')
  @UseGuards(JwtAccessGuard, RolesGuard)
  @Roles(RoleUser.ADMIN, RoleUser.RECEPCIONISTA, RoleUser.VETERINARIO)
  async findResumenByUserId(
    @GetUser() user: JwtPayload,
  ): Promise<ResumenEmpleadoDto> {
    return this.employeeService.findResumenByUserId(parseInt(user.sub));
  }

  @Get('buscar/id/:id')
  @UseGuards(JwtAccessGuard, RolesGuard)
  @Roles(RoleUser.ADMIN)
  async findById(@Param('id') id: number): Promise<ListarEmpleadoDto> {
    return this.employeeService.findByUserId(id);
  }

  @Post('crear')
  async create(@Body() item: RegistraEmpleadoDto) {
    return this.employeeService.create(item);
  }

  @Put('actualizar/me')
  @UseGuards(JwtAccessGuard, RolesGuard)
  @Roles(RoleUser.ADMIN)
  async updateMe(
    @GetUser() user: JwtPayload,
    @Body() item: Partial<ActualizaPerfilDto>,
  ) {
    return await this.employeeService.updatePerfil(parseInt(user.sub), item);
  }

  @Put('actualizar/:id')
  @UseGuards(JwtAccessGuard, RolesGuard)
  @Roles(RoleUser.ADMIN)
  async update(
    @Param('id') id: number,
    @Body() item: Partial<RegistraEmpleadoDto>,
  ) {
    return await this.employeeService.updateEmpleado(id, item);
  }

  @Put('estado/:id/:estado')
  @UseGuards(JwtAccessGuard, RolesGuard)
  @Roles(RoleUser.ADMIN)
  async updateEstado(
    @Param('id') id: number,
    @Param('estado') estado: string,
    @GetUser() user: JwtPayload,
  ) {
    return this.employeeService.updateEstado(id, estado as any, user.email);
  }
}
