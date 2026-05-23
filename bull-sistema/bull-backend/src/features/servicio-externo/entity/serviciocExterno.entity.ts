/* eslint-disable @typescript-eslint/no-unsafe-call */
import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity({ name: 'servicioExterno' })
export class ServicioExterno {
  @PrimaryGeneratedColumn()
  id: number;
  @Column({ type: 'varchar', length: 255 })
  nombre: string;
  @Column({ type: 'varchar', length: 255 })
  descripcion: string;
}
