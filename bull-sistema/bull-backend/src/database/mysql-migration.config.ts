import 'dotenv/config';
import { DataSource } from 'typeorm';
import * as fs from 'fs';
import { User } from '../features/user/entity/user.entity';

import { Almacen } from '../features/almacen/entity/almacen.entity';
import { Producto } from '../features/producto/entity/producto.entity';
import { Proveedor } from '../features/proveedor/entity/proveedor.entity';
import { DetalleCompra } from '../features/detalle-compra/entity/detalleCompra.entity';
import { OrdenCompra } from '../features/orden-compra/entity/ordenCompra.entity';
import { ServicioExterno } from '../features/servicio-externo/entity/serviciocExterno.entity';
import { Employee } from '../features/employee/entity/employee.entity';
import { Servicio } from '../features/servicio/entity/servicio.entity';
import { DetalleVenta } from '../features/detalle-venta/entity/detalleVenta.entity';
import { Venta } from '../features/venta/entity/venta.entity';
import { Cliente } from '../features/cliente/entity/cliente.entity';
import { Stock } from '../features/stok-producto/entity/stock.entity';
import { Paciente } from '../features/paciente/entity/paciente.entity';
import { TipoAnimal } from '../features/paciente/tipo-paciente/entity/tipoAnimal.entity';
import { Raza } from '../features/paciente/tipo-raza/entity/raza.entity';
import { Historial } from '../features/historial/entity/historial.entity';
import { DetalleHistorial } from '@/features/detalle-historial/entity/detalleHistorial.entity';
import { Cita } from '@/features/citas/entity/citas.entity';
import { Tratamiento } from '@/features/tratamientos/entity/tratamiento.entity';
import { Diagnostico } from '@/features/diagnostico/entity/detalleVenta.entity';

export const MigrationDataSource = new DataSource({
  type: 'mysql',
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT || '3306'),
  username: process.env.MYSQL_MIGRATION_USER,
  password: process.env.MYSQL_MIGRATION_PASSWORD,
  database: process.env.DB_DATABASE,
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
  migrations: ['src/database/migrations/*.ts'],
  migrationsTableName: 'migrations_history',
  synchronize: false,
  ssl:
    process.env.DB_SSL === 'true'
      ? {
          ca: fs.readFileSync(process.env.PATH_CA || ''),
          key: fs.readFileSync(process.env.PATH_CLIENT_KEY || ''),
          cert: fs.readFileSync(process.env.PATH_CLIENT_CERT || ''),
        }
      : false,
});
