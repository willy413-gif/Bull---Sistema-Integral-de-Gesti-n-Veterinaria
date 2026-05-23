import { Cliente } from '@/features/cliente/entity/cliente.entity';
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  OneToOne,
} from 'typeorm';
import { Raza } from '../tipo-raza/entity/raza.entity';
import { estadoPaciente } from '@/common/enums/estados.enum';
import { Historial } from '@/features/historial/entity/historial.entity';
import { SexoPaciente } from '@/common/enums/tipos.enum';

@Entity({ name: 'paciente' })
export class Paciente {
  @PrimaryGeneratedColumn()
  id: number;
  @Column({ type: 'varchar', length: 5, unique: true, nullable: false })
  codigo: string;
  @Column({ type: 'varchar', nullable: false })
  nombre: string;
  @Column({ type: 'date', nullable: false })
  fechaNacimiento: Date;
  @Column({ type: 'date', nullable: false })
  fechaRegistro: Date;
  @Column({ type: 'enum', enum: SexoPaciente, nullable: false })
  sexo: SexoPaciente;
  @Column({
    type: 'enum',
    enum: estadoPaciente,
    default: estadoPaciente.ACTIVO,
    nullable: false,
  })
  estado: estadoPaciente;
  @ManyToOne(() => Raza, (raza) => raza.pacientes)
  raza: Raza;
  @ManyToOne(() => Cliente, (cliente) => cliente.mascotas)
  cliente: Cliente;
  @OneToOne(() => Historial, (historial) => historial.paciente)
  historial: Historial;
}
