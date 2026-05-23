/* eslint-disable @typescript-eslint/unbound-method */
import { Module } from '@nestjs/common';
import { LoggerModule } from 'nestjs-pino';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { SunatModule } from './sunat/sunat.module';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { FileModule } from './file/file.module';
import sunatConfig from './config/sunat.config';
import pinoConfig from './config/pino.config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { WriteDatabaseConfig } from './database/write-database.config';
import { ReadDatabaseConfig } from './database/read-database.config';
import { EmployeeModule } from './features/employee/employee.module';
import { UserModule } from './features/user/user.module';
import { AuthModule } from './auth/auth.module';
import redisConfig from './config/redis.config';
import { RedisModule } from './cache/redis.module';
import { ProductoModule } from './features/producto/producto.module';
import { AlmacenModule } from './features/almacen/almacen.module';
import { ProveedorModule } from './features/proveedor/proveedor.module';
import { DetalleCompraModule } from './features/detalle-compra/detalle-compra.module';
import { OrdenCompraModule } from './features/orden-compra/orden-compra.module';
import { HistorialModule } from './features/historial/historial.module';
import { ServicioExternoModule } from './features/servicio-externo/servicio-externo.module';
import { EmailModule } from './email/email.module';
import { ReniecModule } from './reniec/reniec.module';
import { ClienteModule } from './features/cliente/cliente.module';
import { DetalleVentaModule } from './features/detalle-venta/detalle-venta.module';
import { VentaModule } from './features/venta/venta.module';
import { ServicioModule } from './features/servicio/servicio.module';
import { StokProductoModule } from './features/stok-producto/stok-producto.module';
import { PacienteModule } from './features/paciente/paciente.module';
import reniecConfig from './config/reniec.config';
import nextcloudConfig from './config/nextcloud.config';
import { TipoAnimalModule } from './features/paciente/tipo-paciente/tipo-animal.module';
import { TipoRazaModule } from './features/paciente/tipo-raza/tipo-raza.module';
import { DetalleHistorialModule } from './features/detalle-historial/detalle-historial.module';
import { CitasModule } from './features/citas/citas.module';
import { TratamientosModule } from './features/tratamientos/tratamientos.module';
import { DiagnosticoModule } from './features/diagnostico/diagnotico.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [
        sunatConfig,
        pinoConfig,
        redisConfig,
        reniecConfig,
        nextcloudConfig,
      ],
    }),
    LoggerModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        pinoHttp: configService.get('pino'),
      }),
      inject: [ConfigService],
    }),
    TypeOrmModule.forRootAsync({
      name: 'write',
      imports: [ConfigModule],
      useFactory: WriteDatabaseConfig.getConfig,
      inject: [ConfigService],
    }),
    TypeOrmModule.forRootAsync({
      name: 'read',
      imports: [ConfigModule],
      useFactory: ReadDatabaseConfig.getConfig,
      inject: [ConfigService],
    }),
    SunatModule,
    FileModule,
    EmployeeModule,
    UserModule,
    AuthModule,
    RedisModule,
    ProductoModule,
    AlmacenModule,
    ProveedorModule,
    DetalleCompraModule,
    OrdenCompraModule,
    HistorialModule,
    ServicioExternoModule,
    EmailModule,
    ReniecModule,
    ClienteModule,
    DetalleVentaModule,
    VentaModule,
    ServicioModule,
    StokProductoModule,
    PacienteModule,
    TipoAnimalModule,
    TipoRazaModule,
    DetalleHistorialModule,
    CitasModule,
    TratamientosModule,
    DiagnosticoModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
