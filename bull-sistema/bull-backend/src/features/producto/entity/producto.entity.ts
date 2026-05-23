/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { estadoProducto } from '@/common/enums/estados.enum';
import { tipoProducto } from '@/common/enums/tipos.enum';
import { Almacen } from '@/features/almacen/entity/almacen.entity';
import { Stock } from '@/features/stok-producto/entity/stock.entity';
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  OneToMany,
} from 'typeorm';

@Entity({ name: 'producto' })
export class Producto {
  @PrimaryGeneratedColumn()
  id: number;
  @Column({ type: 'varchar', length: 4, unique: true, nullable: false })
  codigo: string;
  @Column({ type: 'varchar', length: 255, nullable: false })
  nombre: string;
  @Column({ type: 'date', nullable: false })
  fechaCreacion: Date;
  @Column({
    type: 'enum',
    enum: estadoProducto,
    default: estadoProducto.DISPONIBLE,
  })
  estado: estadoProducto;
  @Column({
    type: 'enum',
    enum: tipoProducto,
    nullable: false,
  })
  tipo: tipoProducto;
  @OneToMany(() => Stock, (stock) => stock.producto, { eager: true })
  stock: Stock[];
  @ManyToOne(() => Almacen, (almacen) => almacen.productos, { nullable: true })
  almacen: Almacen;
}
