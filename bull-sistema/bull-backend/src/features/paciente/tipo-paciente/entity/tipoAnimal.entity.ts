import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
import { Raza } from '../../tipo-raza/entity/raza.entity';

@Entity({ name: 'tipo_animal' })
export class TipoAnimal {
  @PrimaryGeneratedColumn()
  id: number;
  @Column({ type: 'varchar' })
  nombre: string;
  @OneToMany(() => Raza, (raza) => raza.tipoAnimal)
  razas: Raza[];
}
