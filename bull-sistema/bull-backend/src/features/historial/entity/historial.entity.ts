import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToOne,
  JoinColumn,
  OneToMany,
} from 'typeorm';
import { Paciente } from '../../paciente/entity/paciente.entity';
import { DetalleHistorial } from '@/features/detalle-historial/entity/detalleHistorial.entity';

@Entity({ name: 'historial' })
export class Historial {
  @PrimaryGeneratedColumn()
  @PrimaryGeneratedColumn()
  id: number;
  @Column({ type: 'varchar', length: 5, unique: true })
  codigo: string;
  @Column({ type: 'date' })
  fechaCreacion: Date;
  @OneToMany(
    () => DetalleHistorial,
    (detalleHistorial) => detalleHistorial.historial,
    { eager: true },
  )
  detalleHistorial: DetalleHistorial[];
  @OneToOne(() => Paciente, (paciente) => paciente.historial)
  @JoinColumn()
  paciente: Paciente;
}
