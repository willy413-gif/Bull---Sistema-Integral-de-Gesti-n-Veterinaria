/* eslint-disable @typescript-eslint/no-unsafe-call */
import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
import { tipoDocumento, tipoEntidad } from '@/common/enums/tipos.enum';
import { Venta } from '@/features/venta/entity/venta.entity';
import { estadoCliente } from '@/common/enums/estados.enum';
import { Paciente } from '@/features/paciente/entity/paciente.entity';

@Entity({ name: 'cliente' })
export class Cliente {
  @PrimaryGeneratedColumn()
  id: number;
  @Column({ type: 'varchar', length: 255 })
  nombre: string;
  @Column({ type: 'varchar', length: 20, nullable: false })
  telefono: string;
  @Column({ type: 'varchar', length: 20, nullable: false })
  docIdentidad: string;
  @Column({ type: 'enum', enum: tipoDocumento, nullable: false })
  tipoDoc: tipoDocumento;
  @Column({ type: 'varchar', length: 255 })
  direccion: string;
  @Column({ type: 'varchar', length: 255 })
  correo: string;
  @Column({ type: 'date' })
  fechaRegistro: Date;
  @Column({
    type: 'enum',
    enum: tipoEntidad,
    default: tipoEntidad.NATURAL,
  })
  tipoCliente: tipoEntidad;
  @Column({
    type: 'enum',
    enum: estadoCliente,
    default: estadoCliente.HABILITADO,
  })
  estado: estadoCliente;
  @OneToMany(() => Venta, (venta) => venta.cliente)
  ventas: Venta[];
  @OneToMany(() => Paciente, (mascota) => mascota.cliente)
  mascotas: Paciente[];
}
