import { Cita } from '@/features/citas/entity/citas.entity';
import { Diagnostico } from '@/features/diagnostico/entity/detalleVenta.entity';
import { Historial } from '@/features/historial/entity/historial.entity';
import { Tratamiento } from '@/features/tratamientos/entity/tratamiento.entity';
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  OneToMany,
  OneToOne,
  JoinColumn,
} from 'typeorm';

@Entity({ name: 'detalle_historial' })
export class DetalleHistorial {
  @PrimaryGeneratedColumn()
  id: number;
  @Column({ type: 'date', nullable: true })
  fecha: Date;
  @Column({ type: 'text', nullable: true })
  receta: string;
  @OneToOne(() => Diagnostico, (diagnostico) => diagnostico.detalleHistorial, {
    nullable: true,
  })
  diagnostico: Diagnostico;
  @OneToMany(() => Tratamiento, (tratamiento) => tratamiento.detalleHistorial, {
    nullable: true,
  })
  tratamientos: Tratamiento[];
  @OneToOne(() => Cita, (cita) => cita.detalleHistorial, { nullable: false })
  @JoinColumn()
  cita: Cita;
  @ManyToOne(() => Historial, (historial) => historial.detalleHistorial, {
    nullable: false,
  })
  historial: Historial;
}
