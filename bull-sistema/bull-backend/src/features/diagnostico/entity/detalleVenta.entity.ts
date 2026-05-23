import { DetalleHistorial } from '@/features/detalle-historial/entity/detalleHistorial.entity';
import {
  Column,
  Entity,
  JoinColumn,
  OneToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';

@Entity({ name: 'diagnostico' })
export class Diagnostico {
  @PrimaryGeneratedColumn()
  id: number;
  @Column({ type: 'text' })
  sintomas: string;
  @Column({ type: 'text' })
  diagnostico: string;
  @OneToOne(
    () => DetalleHistorial,
    (detalleHistorial) => detalleHistorial.diagnostico,
    {
      nullable: false,
    },
  )
  @JoinColumn()
  detalleHistorial: DetalleHistorial;
}
