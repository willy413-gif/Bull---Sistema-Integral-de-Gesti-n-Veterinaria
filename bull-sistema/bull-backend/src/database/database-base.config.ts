/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-require-imports */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { ConfigService } from '@nestjs/config';
import { User } from '../features/user/entity/user.entity';

import { Almacen } from '@/features/almacen/entity/almacen.entity';
import { Producto } from '@/features/producto/entity/producto.entity';
import { DetalleCompra } from '@/features/detalle-compra/entity/detalleCompra.entity';
import { OrdenCompra } from '@/features/orden-compra/entity/ordenCompra.entity';
import { Proveedor } from '@/features/proveedor/entity/proveedor.entity';
import { ServicioExterno } from '@/features/servicio-externo/entity/serviciocExterno.entity';
import { Employee } from '@/features/employee/entity/employee.entity';
import { Servicio } from '@/features/servicio/entity/servicio.entity';
import { Venta } from '@/features/venta/entity/venta.entity';
import { Cliente } from '@/features/cliente/entity/cliente.entity';
import { DetalleVenta } from '@/features/detalle-venta/entity/detalleVenta.entity';
import { Stock } from '@/features/stok-producto/entity/stock.entity';
import { Paciente } from '@/features/paciente/entity/paciente.entity';
import { TipoAnimal } from '@/features/paciente/tipo-paciente/entity/tipoAnimal.entity';
import { Raza } from '@/features/paciente/tipo-raza/entity/raza.entity';
import { Historial } from '@/features/historial/entity/historial.entity';
import { DetalleHistorial } from '@/features/detalle-historial/entity/detalleHistorial.entity';
import { Cita } from '@/features/citas/entity/citas.entity';
import { Tratamiento } from '@/features/tratamientos/entity/tratamiento.entity';
import { Diagnostico } from '@/features/diagnostico/entity/detalleVenta.entity';

export abstract class DatabaseBaseConfig {
  protected static getSSLConfig(configService: ConfigService) {
    return configService.get('DB_SSL') === 'true'
      ? {
          ca: require('fs').readFileSync(configService.get('PATH_CA')),
          key: require('fs').readFileSync(configService.get('PATH_CLIENT_KEY')),
          cert: require('fs').readFileSync(
            configService.get('PATH_CLIENT_CERT'),
          ),
        }
      : false;
  }

  protected static getBaseConfig(
    configService: ConfigService,
  ): Partial<TypeOrmModuleOptions> {
    return {
      type: 'mysql',
      entities: [
        User,
        Employee,
        Almacen,
        Producto,
        DetalleCompra,
        OrdenCompra,
        Proveedor,
        ServicioExterno,
        Servicio,
        Cliente,
        Venta,
        DetalleVenta,
        Stock,
        Paciente,
        TipoAnimal,
        Raza,
        Historial,
        DetalleHistorial,
        Cita,
        Tratamiento,
        Diagnostico,
      ],
      ssl: this.getSSLConfig(configService),
    };
  }

  // Pool para escritura
  protected static getWritePoolConfig(): object {
    return {
      connectionLimit: 10,
      waitForConnections: true,
      queueLimit: 0,
      idleTimeout: 120000,
      enableKeepAlive: true,
      keepAliveInitialDelay: 300000,
    };
  }

  // Pool para lectura
  protected static getReadPoolConfig(): object {
    return {
      connectionLimit: 20, // Muchas conexiones para lectura
      waitForConnections: true, // Esperar conexiones
      queueLimit: 100, // Cola más grande
      idleTimeout: 30000, // 30 segundos (rápido)
      enableKeepAlive: true, // Mantener conexiones vivas
      keepAliveInitialDelay: 60000, // 1 minuto
    };
  }
}
