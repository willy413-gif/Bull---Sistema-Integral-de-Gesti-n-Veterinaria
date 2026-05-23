/* eslint-disable @typescript-eslint/no-unsafe-return */
/* eslint-disable @typescript-eslint/no-unsafe-call */
import { Cita } from '@/features/citas/entity/citas.entity';
import { estadoEmpleado } from '../../../common/enums/estados.enum';
import { Cargo, Sexo } from '../../../common/enums/personas.enum';
import { DetalleCompra } from '../../detalle-compra/entity/detalleCompra.entity';
import { User } from '../../user/entity/user.entity';
import { Venta } from '../../venta/entity/venta.entity';
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToOne,
  OneToMany,
} from 'typeorm';

@Entity({ name: 'employee' })
export class Employee {
  @PrimaryGeneratedColumn()
  id: number;
  @Column({ type: 'varchar', length: 255, nullable: false })
  nombre: string;
  @Column({ type: 'varchar', length: 255, nullable: false })
  apellido: string;
  @Column({ type: 'varchar', length: 20, nullable: false })
  telefono: string;
  @Column({ type: 'varchar', length: 8, nullable: false })
  dni: string;
  @Column({ type: 'enum', enum: Sexo, nullable: false })
  sexo: Sexo;
  @Column({ type: 'enum', enum: Cargo, nullable: false })
  cargo: Cargo;
  @Column({ type: 'date', nullable: false })
  fechaNacimiento: Date;
  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: false })
  salario: number;
  @Column({
    type: 'enum',
    enum: estadoEmpleado,
    default: estadoEmpleado.ACTIVO,
  })
  estado: estadoEmpleado;
  @OneToOne(() => User, (user) => user.empleadoID)
  usuario: User;
  @OneToMany(() => DetalleCompra, (compras) => compras.encargado, {
    eager: true,
  })
  compras: DetalleCompra[];
  @OneToMany(() => Venta, (ventas) => ventas.encargado, { eager: true })
  ventasRegistradas: Venta[];
  @OneToMany(() => Cita, (citas) => citas.encargado, { eager: true })
  citas: Cita[];
}
