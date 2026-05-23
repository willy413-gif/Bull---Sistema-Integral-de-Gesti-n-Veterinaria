/* eslint-disable @typescript-eslint/no-unsafe-return */
import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Put,
  UseGuards,
} from '@nestjs/common';
import { UserService } from './user.service';
import { JwtAccessGuard } from '@/common/guards/jwt-access.guard';
import { JwtPayload } from '@/common/types/jwt-payload.type';
import { GetUser } from '@/common/decorators/get-user.decorator';
import { Roles } from '@/common/decorators/roles.decorator';
import { RoleUser } from '@/common/enums/roles.enum';
import { RolesGuard } from '@/common/guards/roles.guard';

@Controller('user')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Get('listar')
  @UseGuards(JwtAccessGuard, RolesGuard)
  @Roles(RoleUser.ADMIN)
  async listarUsuarios() {
    return this.userService.findAll();
  }

  @Get('buscar/me')
  @UseGuards(JwtAccessGuard, RolesGuard)
  @Roles(RoleUser.ADMIN, RoleUser.RECEPCIONISTA, RoleUser.VETERINARIO)
  async buscarMiUser(@GetUser() user: JwtPayload) {
    return this.userService.findByEmail(user.email);
  }

  @Put('cambiar-contraseña/me')
  @UseGuards(JwtAccessGuard, RolesGuard)
  @Roles(RoleUser.ADMIN, RoleUser.RECEPCIONISTA, RoleUser.VETERINARIO)
  async cambiarContraseña(
    @GetUser() user: JwtPayload,
    @Body() newPassword: string,
  ) {
    return this.userService.updatePassword(user.email, newPassword);
  }

  @Put('cambiar-estado/:id/:estado')
  @UseGuards(JwtAccessGuard, RolesGuard)
  @Roles(RoleUser.ADMIN)
  async cambiarEstado(
    @Param('id') id: number,
    @Param('estado') estado: string,
    @GetUser() user: JwtPayload,
  ) {
    return this.userService.updateEstado(id, estado, user.email);
  }

  @Put('cambiar-rol/:id/:rol')
  @UseGuards(JwtAccessGuard, RolesGuard)
  @Roles(RoleUser.ADMIN)
  async cambiarRol(
    @Param('id') id: number,
    @Param('rol') rol: string,
    @GetUser() user: JwtPayload,
  ) {
    return this.userService.updateRole(id, rol, user.email);
  }

  @Delete('eliminar/id/:id')
  @UseGuards(JwtAccessGuard, RolesGuard)
  @Roles(RoleUser.ADMIN)
  async eliminarMiUser(@Param('id') id: string) {
    return this.userService.delete(parseInt(id));
  }
}
