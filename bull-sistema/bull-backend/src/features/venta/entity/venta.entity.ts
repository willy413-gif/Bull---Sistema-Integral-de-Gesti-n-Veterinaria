import { estadoComprobante, estadoVenta } from '@/common/enums/estados.enum';
import { tipoComprobante } from '@/common/enums/tipos.enum';
import { Cliente } from '@/features/cliente/entity/cliente.entity';
import { DetalleVenta } from '@/features/detalle-venta/entity/detalleVenta.entity';
import { Employee } from '@/features/employee/entity/employee.entity';
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToMany,
  ManyToOne,
  JoinColumn,
} from 'typeorm';

@Entity({ name: 'venta' })
export class Venta {
  @PrimaryGeneratedColumn()
  id: number;
  @Column({ type: 'int', nullable: false })
  numero: number;
  @Column({ type: 'date', nullable: false })
  fechaRegistro: Date;
  @Column({ type: 'varchar', length: 5, nullable: false })
  serie: string;
  @Column({ type: 'int', nullable: false })
  productos: number;
  @Column({ type: 'int', nullable: false })
  servicios: number;
  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0.0 })
  subTotal: number;
  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0.0 })
  descuentotal: number;
  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0.0 })
  igvTotal: number;
  @Column({
    type: 'decimal',
    precision: 4,
    scale: 2,
    nullable: false,
    default: 0.18,
  })
  tasaIgv: number;
  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0.0 })
  precioTotal: number;
  @Column({
    type: 'enum',
    enum: estadoVenta,
    default: estadoVenta.PENDIENTE,
  })
  estado: estadoVenta;
  @ManyToOne(() => Cliente, (cliente) => cliente.ventas, {
    nullable: true,
  })
  @JoinColumn({ name: 'clienteId' })
  cliente: Cliente;
  @Column({
    type: 'enum',
    enum: tipoComprobante,
    nullable: false,
  })
  tipoComprobante: tipoComprobante;
  @Column({
    type: 'enum',
    enum: estadoComprobante,
    default: estadoComprobante.NO_EMITIDO,
  })
  facturacion: estadoComprobante;
  @ManyToOne(() => Employee, (encargado) => encargado.ventasRegistradas, {
    nullable: false,
  })
  @JoinColumn({ name: 'encargadoId' })
  encargado: Employee;
  @Column({ type: 'varchar', length: 255, nullable: true })
  urlComprobante: string;
  @OneToMany(() => DetalleVenta, (detalle) => detalle.venta, {
    eager: true,
  })
  detalle: DetalleVenta[];
}
