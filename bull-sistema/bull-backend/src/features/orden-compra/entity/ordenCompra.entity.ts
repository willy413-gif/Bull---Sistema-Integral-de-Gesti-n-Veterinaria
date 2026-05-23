/* eslint-disable @typescript-eslint/no-unsafe-call */
import { estadoOrdenCompra } from '@/common/enums/estados.enum';
import { DetalleCompra } from '@/features/detalle-compra/entity/detalleCompra.entity';
import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';

@Entity({ name: 'ordenCompra' })
export class OrdenCompra {
  @PrimaryGeneratedColumn()
  id: number;
  @Column({ type: 'date', nullable: false })
  fechaCreacion: Date;
  @Column({ type: 'varchar', length: 255, unique: true, nullable: false })
  codigo: string;
  @Column({ type: 'int', nullable: false })
  productos: number;
  @Column({ type: 'int', nullable: false })
  servicios: number;
  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0.0 })
  presupuesto: number;
  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0.0 })
  costoTotal: number;
  @Column({ type: 'date', nullable: false })
  fechaLimite: Date;
  @Column({
    type: 'enum',
    enum: estadoOrdenCompra,
    default: estadoOrdenCompra.PENDIENTE,
  })
  estado: estadoOrdenCompra;
  @OneToMany(() => DetalleCompra, (detalle) => detalle.orden, {
    eager: true,
  })
  detalle: DetalleCompra[];
}
