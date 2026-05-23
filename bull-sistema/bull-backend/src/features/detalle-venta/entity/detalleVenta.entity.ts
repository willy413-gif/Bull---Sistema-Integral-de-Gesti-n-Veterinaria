import { estadoVenta } from '@/common/enums/estados.enum';
import { tipoVenta, tipoUnidadCompra } from '@/common/enums/tipos.enum';

import { Producto } from '@/features/producto/entity/producto.entity';
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Venta } from '@/features/venta/entity/venta.entity';
import { Servicio } from '@/features/servicio/entity/servicio.entity';

@Entity({ name: 'detalleVenta' })
export class DetalleVenta {
  @PrimaryGeneratedColumn()
  id: number;
  @ManyToOne(() => Venta, (venta) => venta.detalle, {
    onDelete: 'CASCADE',
    nullable: false,
  })
  venta: Venta;
  @Column({ type: 'int', nullable: false })
  item_id: number;
  @Column({ type: 'enum', enum: tipoVenta, nullable: false })
  item_tipo: tipoVenta;
  @Column({ type: 'int', nullable: false })
  cantidad: number;
  @Column({ type: 'enum', enum: tipoUnidadCompra, nullable: false })
  unidad: tipoUnidadCompra;
  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  precio_unidad: number;
  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  descuento_monto: number;
  @Column({ type: 'decimal', precision: 4, scale: 2, default: 0 })
  descuento_porcentaje: number;
  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  subtotal_linea: number;
  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  igv_linea: number;
  @Column({
    type: 'enum',
    enum: estadoVenta,
    default: estadoVenta.PENDIENTE,
  })
  estado: estadoVenta;

  // Relaciones polimórficas opcionales
  @ManyToOne(() => Producto, {
    nullable: true,
    createForeignKeyConstraints: false,
  })
  @JoinColumn({ name: 'item_id' })
  producto?: Producto;

  @ManyToOne(() => Servicio, {
    nullable: true,
    createForeignKeyConstraints: false,
  })
  @JoinColumn({ name: 'item_id' })
  servicio?: Servicio;

  // Método helper para obtener el item según el tipo
  getItem(): Producto | Servicio | null {
    return this.item_tipo === tipoVenta.PRODUCTO
      ? this.producto || null
      : this.servicio || null;
  }
}
