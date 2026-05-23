/* eslint-disable @typescript-eslint/no-unsafe-call */
import { StatusUser } from '../../../common/enums/estados.enum';
import { RoleUser } from '../../../common/enums/roles.enum';
import { Employee } from '../../employee/entity/employee.entity';

import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToOne,
  JoinColumn,
} from 'typeorm';

@Entity({ name: 'user' })
export class User {
  @PrimaryGeneratedColumn()
  id: number;
  @Column({ type: 'varchar', length: 255, unique: true })
  email: string;
  @Column({ type: 'varchar', length: 255 })
  password: string;
  @Column({ type: 'enum', enum: RoleUser, default: RoleUser.RECEPCIONISTA })
  role: RoleUser;
  @Column({ type: 'date' })
  fechaCreacion: Date;
  @Column({ type: 'enum', enum: StatusUser, default: StatusUser.ACTIVE })
  estado: StatusUser;
  @OneToOne(() => Employee, (employee) => employee.usuario, {
    onDelete: 'CASCADE',
    nullable: false,
  })
  @JoinColumn()
  empleadoID: Employee;
}
