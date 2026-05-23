import { Employee } from '@/features/employee/entity/employee.entity';
import { Servicio } from '@/features/servicio/entity/servicio.entity';
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  OneToOne,
} from 'typeorm';
import { DetalleHistorial } from '../../detalle-historial/entity/detalleHistorial.entity';
import { estadoCita } from '@/common/enums/estados.enum';

@Entity({ name: 'cita' })
export class Cita {
  @PrimaryGeneratedColumn()
  id: number;
  @Column({ type: 'date', nullable: false })
  fechaProgramada: Date;
  @Column({ type: 'time', nullable: false })
  horaProgramada: string;
  @Column({ type: 'enum', enum: estadoCita, default: estadoCita.PROGRAMADA })
  estado: estadoCita;
  @ManyToOne(() => Servicio, (servicio) => servicio.citas, { nullable: false })
  tipoCita: Servicio;
  @ManyToOne(() => Employee, (employee) => employee.citas, { nullable: true })
  encargado: Employee;
  @OneToOne(() => DetalleHistorial, (detalleHistorial) => detalleHistorial.cita)
  detalleHistorial: DetalleHistorial;
}
