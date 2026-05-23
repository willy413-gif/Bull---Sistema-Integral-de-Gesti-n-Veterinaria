import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  OneToMany,
} from 'typeorm';
import { TipoAnimal } from '../../tipo-paciente/entity/tipoAnimal.entity';
import { Paciente } from '../../entity/paciente.entity';

@Entity({ name: 'raza' })
export class Raza {
  @PrimaryGeneratedColumn()
  id: number;
  @Column({ type: 'varchar' })
  nombre: string;
  @Column({ type: 'varchar' })
  descripcion: string;
  @ManyToOne(() => TipoAnimal, (tipoAnimal) => tipoAnimal.razas, {
    nullable: false,
    eager: true,
  })
  tipoAnimal: TipoAnimal;
  @OneToMany(() => Paciente, (paciente) => paciente.raza)
  pacientes: Paciente[];
}
