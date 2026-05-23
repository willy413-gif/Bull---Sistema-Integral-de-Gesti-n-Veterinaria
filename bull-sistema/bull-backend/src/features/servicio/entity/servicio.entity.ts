/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { estadoServicio } from '@/common/enums/estados.enum';
import { TipoServicio } from '@/common/enums/tipos.enum';
import { Cita } from '@/features/citas/entity/citas.entity';
import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';

@Entity({ name: 'servicio' })
export class Servicio {
  @PrimaryGeneratedColumn()
  id: number;
  @Column({ type: 'varchar', length: 5, nullable: false })
  codigo: string;
  @Column({ type: 'varchar', length: 150, nullable: false })
  nombre: string;
  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  precio: number;
  @Column({
    type: 'enum',
    enum: estadoServicio,
    default: estadoServicio.ACTIVO,
  })
  estado: estadoServicio;
  @Column({ type: 'text', nullable: false })
  descripcion: string;
  @Column({
    type: 'enum',
    enum: TipoServicio,
    nullable: false,
  })
  tipo: TipoServicio; // ¡Usando tus 3 tipos genéricos!
  @Column({ type: 'date', nullable: false })
  fechaCreacion: Date;
  @OneToMany(() => Cita, (cita) => cita.tipoCita)
  citas: Cita[];
}
