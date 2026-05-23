import { estadoTratamiento } from './../../../common/enums/estados.enum';
import { DetalleHistorial } from '@/features/detalle-historial/entity/detalleHistorial.entity';
import { Entity, PrimaryGeneratedColumn, Column, ManyToOne } from 'typeorm';

@Entity({ name: 'tratamiento' })
export class Tratamiento {
  @PrimaryGeneratedColumn()
  id: number;
  @Column({ type: 'varchar', nullable: false })
  nombre: string;
  @Column({ type: 'text', nullable: true })
  descripcion: string;
  @Column({ type: 'date', nullable: false })
  fechaInicio: Date;
  @Column({ type: 'date', nullable: true })
  fechaFin: Date;
  @Column({
    type: 'enum',
    enum: estadoTratamiento,
    default: estadoTratamiento.EN_PROGRESO,
    nullable: false,
  })
  estado: estadoTratamiento;
  @ManyToOne(
    () => DetalleHistorial,
    (detalleHistorial) => detalleHistorial.tratamientos,
    { nullable: false },
  )
  detalleHistorial: DetalleHistorial;
}
