/* eslint-disable @typescript-eslint/no-unsafe-call */
import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
import { DetalleCompra } from '@/features/detalle-compra/entity/detalleCompra.entity';
import { estadoProveedor } from '@/common/enums/estados.enum';
import { tipoDocumento, tipoEntidad } from '@/common/enums/tipos.enum';

@Entity({ name: 'proveedor' })
export class Proveedor {
  @PrimaryGeneratedColumn()
  id: number;
  @Column({ type: 'varchar', length: 255 })
  nombre: string;
  @Column({ type: 'varchar', length: 20 })
  telefono: string;
  @Column({ type: 'varchar', length: 20 })
  docIdentidad: string;
  @Column({ type: 'enum', enum: tipoDocumento, nullable: true })
  tipoDoc: tipoDocumento;
  @Column({ type: 'varchar', length: 255 })
  direccion: string;
  @Column({ type: 'varchar', length: 255 })
  correo: string;
  @Column({
    type: 'enum',
    enum: estadoProveedor,
    default: estadoProveedor.PRUEBA,
  })
  estado: estadoProveedor;
  @Column({ type: 'date' })
  fechaCreacion: Date;
  @Column({ type: 'varchar', length: 255 })
  description: string;
  @Column({
    type: 'enum',
    enum: tipoEntidad,
    default: tipoEntidad.JURIDICO,
  })
  tipoProveedor: tipoEntidad;
  @Column({ type: 'varchar', length: 20 })
  especialidad: string;
  @OneToMany(() => DetalleCompra, (ventas) => ventas.proveedor)
  ventas: DetalleCompra[];
}
