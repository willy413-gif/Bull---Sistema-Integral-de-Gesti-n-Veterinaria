import { Module, forwardRef } from '@nestjs/common';
import { DetalleCompraService } from './detalle-compra.service';
import { DetalleCompraController } from './detalle-compra.controller';
import { RedisModule } from '@/cache/redis.module';
import { TypeOrmModule } from '@nestjs/typeorm/dist/typeorm.module';
import { DetalleCompra } from './entity/detalleCompra.entity';
import { ProductoModule } from '../producto/producto.module';
import { ServicioExternoModule } from '../servicio-externo/servicio-externo.module';
import { OrdenCompraModule } from '../orden-compra/orden-compra.module';
import { ProveedorModule } from '../proveedor/proveedor.module';
import { EmployeeModule } from '../employee/employee.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([DetalleCompra], 'read'),
    TypeOrmModule.forFeature([DetalleCompra], 'write'),
    RedisModule,
    forwardRef(() => OrdenCompraModule),
    ProductoModule,
    ServicioExternoModule,
    ProveedorModule,
    EmployeeModule,
  ],
  providers: [DetalleCompraService],
  controllers: [DetalleCompraController],
  exports: [DetalleCompraService],
})
export class DetalleCompraModule {}
