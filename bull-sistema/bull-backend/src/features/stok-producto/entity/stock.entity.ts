/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { tipoPresentacion } from '@/common/enums/tipos.enum';
import { Producto } from '@/features/producto/entity/producto.entity';
import { Entity, PrimaryGeneratedColumn, Column, ManyToOne } from 'typeorm';

@Entity({ name: 'stock' })
export class Stock {
  @PrimaryGeneratedColumn()
  id: number;
  @ManyToOne(() => Producto, (producto) => producto.stock, {
    onDelete: 'CASCADE',
    nullable: false,
  })
  producto: Producto;
  @Column({ type: 'enum', enum: tipoPresentacion, nullable: false })
  presentacion: tipoPresentacion;
  @Column({ type: 'numeric', precision: 10, scale: 2, nullable: false })
  precioUnitario: number;
  @Column({ type: 'int', default: 0, nullable: false })
  stock: number;
  @Column({ type: 'int', default: 0, nullable: false })
  stockMinimo: number;
}
