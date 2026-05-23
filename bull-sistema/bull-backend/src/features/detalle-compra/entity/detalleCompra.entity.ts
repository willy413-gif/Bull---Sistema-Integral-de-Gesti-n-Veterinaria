import { estadoDetalleCompra } from '@/common/enums/estados.enum';
import { tipoCompra, tipoUnidadCompra } from '@/common/enums/tipos.enum';

import { OrdenCompra } from '@/features/orden-compra/entity/ordenCompra.entity';
import { Producto } from '@/features/producto/entity/producto.entity';
import { ServicioExterno } from '@/features/servicio-externo/entity/serviciocExterno.entity';
import { Proveedor } from '@/features/proveedor/entity/proveedor.entity';
import { Employee } from '@/features/employee/entity/employee.entity';
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from 'typeorm';

@Entity({ name: 'detalleCompra' })
export class DetalleCompra {
  @PrimaryGeneratedColumn()
  id: number;
  @ManyToOne(() => OrdenCompra, (orden) => orden.detalle, {
    onDelete: 'CASCADE',
    nullable: false,
  })
  orden: OrdenCompra;
  @Column({ type: 'int', nullable: false })
  item_id: number;
  @Column({ type: 'enum', enum: tipoCompra, default: tipoCompra.PRODUCTO })
  item_tipo: tipoCompra;
  @Column({
    type: 'enum',
    enum: tipoUnidadCompra,
    default: tipoUnidadCompra.UNIDAD,
  })
  unidad: tipoUnidadCompra;
  @Column({ type: 'int', nullable: false })
  cantidad: number;
  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  costo_unidad: number;
  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  costo_total: number;
  @ManyToOne(() => Employee, (encargado) => encargado.compras, {
    nullable: true,
  })
  encargado: Employee;
  @ManyToOne(() => Proveedor, (proveedor) => proveedor.ventas, {
    nullable: true,
  })
  proveedor: Proveedor;
  @Column({
    type: 'enum',
    enum: estadoDetalleCompra,
    default: estadoDetalleCompra.NO_ASIGNADA,
  })
  estado: estadoDetalleCompra;

  // Relaciones polimórficas opcionales
  @ManyToOne(() => Producto, {
    nullable: true,
    createForeignKeyConstraints: false,
  })
  @JoinColumn({ name: 'item_id' })
  producto?: Producto;

  @ManyToOne(() => ServicioExterno, {
    nullable: true,
    createForeignKeyConstraints: false,
  })
  @JoinColumn({ name: 'item_id' })
  servicioExterno?: ServicioExterno;

  // Método helper para obtener el item según el tipo
  getItem(): Producto | ServicioExterno | null {
    return this.item_tipo === tipoCompra.PRODUCTO
      ? this.producto || null
      : this.servicioExterno || null;
  }
}
