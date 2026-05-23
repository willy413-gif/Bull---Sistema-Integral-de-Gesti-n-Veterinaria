/* eslint-disable @typescript-eslint/no-unsafe-call */

import { estadoAlmacen } from '@/common/enums/estados.enum';
import { Producto } from '@/features/producto/entity/producto.entity';
import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';

@Entity({ name: 'almacen' })
export class Almacen {
  @PrimaryGeneratedColumn()
  id: number;
  @Column({ type: 'varchar', length: 3, nullable: false, unique: true })
  codigo: string;
  @Column({ type: 'date', nullable: false })
  fechaRegistro: Date;
  @Column({ type: 'enum', enum: estadoAlmacen, default: estadoAlmacen.VACIO })
  estado: estadoAlmacen;
  @Column({ type: 'varchar', length: 255, nullable: false })
  direccion: string;
  @OneToMany(() => Producto, (producto) => producto.almacen)
  productos: Producto[];
}
