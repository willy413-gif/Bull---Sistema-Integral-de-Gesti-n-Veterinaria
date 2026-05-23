import { MigrationInterface, QueryRunner } from 'typeorm';

export class SistemaBull1763051821589 implements MigrationInterface {
  name = 'SistemaBull1763051821589';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE \`servicio\` (\`id\` int NOT NULL AUTO_INCREMENT, \`codigo\` varchar(5) NOT NULL, \`nombre\` varchar(150) NOT NULL, \`precio\` decimal(10,2) NOT NULL DEFAULT '0.00', \`estado\` enum ('Activo', 'Inactivo') NOT NULL DEFAULT 'Activo', \`descripcion\` text NOT NULL, \`tipo\` enum ('Clínico', 'Estético', 'Alquiler') NOT NULL, \`fechaCreacion\` date NOT NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`,
    );
    await queryRunner.query(
      `CREATE TABLE \`diagnostico\` (\`id\` int NOT NULL AUTO_INCREMENT, \`sintomas\` text NOT NULL, \`diagnostico\` text NOT NULL, \`detalleHistorialId\` int NOT NULL, UNIQUE INDEX \`REL_d105ba7306e8c3ed7bea8737a6\` (\`detalleHistorialId\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`,
    );
    await queryRunner.query(
      `CREATE TABLE \`almacen\` (\`id\` int NOT NULL AUTO_INCREMENT, \`codigo\` varchar(3) NOT NULL, \`fechaRegistro\` date NOT NULL, \`estado\` enum ('lleno', 'parcial', 'vacio') NOT NULL DEFAULT 'vacio', \`direccion\` varchar(255) NOT NULL, UNIQUE INDEX \`IDX_c6032ddff0be3482f0e46b8747\` (\`codigo\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`,
    );
    await queryRunner.query(
      `CREATE TABLE \`stock\` (\`id\` int NOT NULL AUTO_INCREMENT, \`presentacion\` enum ('unidad', 'caja', 'blister') NOT NULL, \`precioUnitario\` decimal(10,2) NOT NULL, \`stock\` int NOT NULL DEFAULT '0', \`stockMinimo\` int NOT NULL DEFAULT '0', \`productoId\` int NOT NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`,
    );
    await queryRunner.query(
      `CREATE TABLE \`producto\` (\`id\` int NOT NULL AUTO_INCREMENT, \`codigo\` varchar(4) NOT NULL, \`nombre\` varchar(255) NOT NULL, \`fechaCreacion\` date NOT NULL, \`estado\` enum ('disponible', 'descontinuado') NOT NULL DEFAULT 'disponible', \`tipo\` enum ('Alimento', 'Farmacia', 'Higiene y Cuidado', 'Accesorios') NOT NULL, \`almacenId\` int NULL, UNIQUE INDEX \`IDX_4ecaa777d3efc10b5a6327cfe4\` (\`codigo\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`,
    );
    await queryRunner.query(
      `CREATE TABLE \`detalleVenta\` (\`id\` int NOT NULL AUTO_INCREMENT, \`item_id\` int NOT NULL, \`item_tipo\` enum ('Producto', 'Servicio') NOT NULL, \`cantidad\` int NOT NULL, \`unidad\` enum ('unidad', 'blister', 'caja', 'hora', 'dia', 'mes') NOT NULL, \`precio_unidad\` decimal(10,2) NOT NULL DEFAULT '0.00', \`descuento_monto\` decimal(10,2) NOT NULL DEFAULT '0.00', \`descuento_porcentaje\` decimal(4,2) NOT NULL DEFAULT '0.00', \`subtotal_linea\` decimal(10,2) NOT NULL DEFAULT '0.00', \`igv_linea\` decimal(10,2) NOT NULL DEFAULT '0.00', \`estado\` enum ('pendiente', 'atendida', 'cancelada') NOT NULL DEFAULT 'pendiente', \`ventaId\` int NOT NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`,
    );
    await queryRunner.query(
      `CREATE TABLE \`venta\` (\`id\` int NOT NULL AUTO_INCREMENT, \`numero\` int NOT NULL, \`fechaRegistro\` date NOT NULL, \`serie\` varchar(5) NOT NULL, \`productos\` int NOT NULL, \`servicios\` int NOT NULL, \`subTotal\` decimal(10,2) NOT NULL DEFAULT '0.00', \`descuentotal\` decimal(10,2) NOT NULL DEFAULT '0.00', \`igvTotal\` decimal(10,2) NOT NULL DEFAULT '0.00', \`tasaIgv\` decimal(4,2) NOT NULL DEFAULT '0.18', \`precioTotal\` decimal(10,2) NOT NULL DEFAULT '0.00', \`estado\` enum ('pendiente', 'atendida', 'cancelada') NOT NULL DEFAULT 'pendiente', \`tipoComprobante\` enum ('Boleta', 'Factura') NOT NULL, \`facturacion\` enum ('No Emitido', 'Emitido - Pendiente Envio', 'Enviado - Esperando Rpta', 'Aceptado', 'Rechazado', 'Anulación Solicitada') NOT NULL DEFAULT 'No Emitido', \`urlComprobante\` varchar(255) NULL, \`clienteId\` int NULL, \`encargadoId\` int NOT NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`,
    );
    await queryRunner.query(
      `CREATE TABLE \`cliente\` (\`id\` int NOT NULL AUTO_INCREMENT, \`nombre\` varchar(255) NOT NULL, \`telefono\` varchar(20) NOT NULL, \`docIdentidad\` varchar(20) NOT NULL, \`tipoDoc\` enum ('dni', 'ruc', 'pasaporte') NOT NULL, \`direccion\` varchar(255) NOT NULL, \`correo\` varchar(255) NOT NULL, \`fechaRegistro\` date NOT NULL, \`tipoCliente\` enum ('natural', 'juridico') NOT NULL DEFAULT 'natural', \`estado\` enum ('habilitado', 'baneado') NOT NULL DEFAULT 'habilitado', PRIMARY KEY (\`id\`)) ENGINE=InnoDB`,
    );
    await queryRunner.query(
      `CREATE TABLE \`tipo_animal\` (\`id\` int NOT NULL AUTO_INCREMENT, \`nombre\` varchar(255) NOT NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`,
    );
    await queryRunner.query(
      `CREATE TABLE \`raza\` (\`id\` int NOT NULL AUTO_INCREMENT, \`nombre\` varchar(255) NOT NULL, \`descripcion\` varchar(255) NOT NULL, \`tipoAnimalId\` int NOT NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`,
    );
    await queryRunner.query(
      `CREATE TABLE \`paciente\` (\`id\` int NOT NULL AUTO_INCREMENT, \`codigo\` varchar(5) NOT NULL, \`nombre\` varchar(255) NOT NULL, \`fechaNacimiento\` date NOT NULL, \`fechaRegistro\` date NOT NULL, \`sexo\` enum ('hombre', 'femenino', 'otro') NOT NULL, \`estado\` enum ('activo', 'baja') NOT NULL DEFAULT 'activo', \`razaId\` int NULL, \`clienteId\` int NULL, UNIQUE INDEX \`IDX_7da32c5e4bc3f5356187b8a1cc\` (\`codigo\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`,
    );
    await queryRunner.query(
      `CREATE TABLE \`historial\` (\`id\` int NOT NULL AUTO_INCREMENT, \`codigo\` varchar(5) NOT NULL, \`fechaCreacion\` date NOT NULL, \`pacienteId\` int NULL, UNIQUE INDEX \`IDX_3aa6b2c7ed5322b45b599411b2\` (\`codigo\`), UNIQUE INDEX \`REL_724c28db9368fb5e0e20def879\` (\`pacienteId\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`,
    );
    await queryRunner.query(
      `CREATE TABLE \`tratamiento\` (\`id\` int NOT NULL AUTO_INCREMENT, \`nombre\` varchar(255) NOT NULL, \`descripcion\` text NULL, \`fechaInicio\` date NOT NULL, \`fechaFin\` date NULL, \`estado\` enum ('en_progreso', 'completado', 'cancelado') NOT NULL DEFAULT 'en_progreso', \`detalleHistorialId\` int NOT NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`,
    );
    await queryRunner.query(
      `CREATE TABLE \`detalle_historial\` (\`id\` int NOT NULL AUTO_INCREMENT, \`fecha\` date NULL, \`receta\` text NULL, \`citaId\` int NOT NULL, \`historialId\` int NOT NULL, UNIQUE INDEX \`REL_04cf873b0dc761326350a94616\` (\`citaId\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`,
    );
    await queryRunner.query(
      `CREATE TABLE \`cita\` (\`id\` int NOT NULL AUTO_INCREMENT, \`fechaProgramada\` date NOT NULL, \`horaProgramada\` time NOT NULL, \`estado\` enum ('programada', 'atendida', 'cancelada') NOT NULL DEFAULT 'programada', \`tipoCitaId\` int NOT NULL, \`encargadoId\` int NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`,
    );
    await queryRunner.query(
      `CREATE TABLE \`ordenCompra\` (\`id\` int NOT NULL AUTO_INCREMENT, \`fechaCreacion\` date NOT NULL, \`codigo\` varchar(255) NOT NULL, \`productos\` int NOT NULL, \`servicios\` int NOT NULL, \`presupuesto\` decimal(10,2) NOT NULL DEFAULT '0.00', \`costoTotal\` decimal(10,2) NOT NULL DEFAULT '0.00', \`fechaLimite\` date NOT NULL, \`estado\` enum ('pendiente', 'completada', 'cancelada') NOT NULL DEFAULT 'pendiente', UNIQUE INDEX \`IDX_3924592bc779c198b05f55d1bb\` (\`codigo\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`,
    );
    await queryRunner.query(
      `CREATE TABLE \`servicioExterno\` (\`id\` int NOT NULL AUTO_INCREMENT, \`nombre\` varchar(255) NOT NULL, \`descripcion\` varchar(255) NOT NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`,
    );
    await queryRunner.query(
      `CREATE TABLE \`proveedor\` (\`id\` int NOT NULL AUTO_INCREMENT, \`nombre\` varchar(255) NOT NULL, \`telefono\` varchar(20) NOT NULL, \`docIdentidad\` varchar(20) NOT NULL, \`tipoDoc\` enum ('dni', 'ruc', 'pasaporte') NULL, \`direccion\` varchar(255) NOT NULL, \`correo\` varchar(255) NOT NULL, \`estado\` enum ('prueba', 'recomendado', 'no_recomendado', 'inactivo') NOT NULL DEFAULT 'prueba', \`fechaCreacion\` date NOT NULL, \`description\` varchar(255) NOT NULL, \`tipoProveedor\` enum ('natural', 'juridico') NOT NULL DEFAULT 'juridico', \`especialidad\` varchar(20) NOT NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`,
    );
    await queryRunner.query(
      `CREATE TABLE \`detalleCompra\` (\`id\` int NOT NULL AUTO_INCREMENT, \`item_id\` int NOT NULL, \`item_tipo\` enum ('producto', 'servicio') NOT NULL DEFAULT 'producto', \`unidad\` enum ('unidad', 'blister', 'caja', 'hora', 'dia', 'mes') NOT NULL DEFAULT 'unidad', \`cantidad\` int NOT NULL, \`costo_unidad\` decimal(10,2) NOT NULL DEFAULT '0.00', \`costo_total\` decimal(10,2) NOT NULL DEFAULT '0.00', \`estado\` enum ('np_asignada', 'asignada', 'completada', 'cancelada') NOT NULL DEFAULT 'np_asignada', \`ordenId\` int NOT NULL, \`encargadoId\` int NULL, \`proveedorId\` int NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`,
    );
    await queryRunner.query(
      `CREATE TABLE \`employee\` (\`id\` int NOT NULL AUTO_INCREMENT, \`nombre\` varchar(255) NOT NULL, \`apellido\` varchar(255) NOT NULL, \`telefono\` varchar(20) NOT NULL, \`dni\` varchar(8) NOT NULL, \`sexo\` enum ('hombre', 'femenino', 'otro') NOT NULL, \`cargo\` enum ('gerente', 'recepcionista', 'veterinario', 'asistente', 'auxiliar_limpieza') NOT NULL, \`fechaNacimiento\` date NOT NULL, \`salario\` decimal(10,2) NOT NULL, \`estado\` enum ('activo', 'vacaciones', 'cesado') NOT NULL DEFAULT 'activo', PRIMARY KEY (\`id\`)) ENGINE=InnoDB`,
    );
    await queryRunner.query(
      `CREATE TABLE \`user\` (\`id\` int NOT NULL AUTO_INCREMENT, \`email\` varchar(255) NOT NULL, \`password\` varchar(255) NOT NULL, \`role\` enum ('admin', 'recepcionista', 'veterinario') NOT NULL DEFAULT 'recepcionista', \`fechaCreacion\` date NOT NULL, \`estado\` enum ('active', 'deshabilitado') NOT NULL DEFAULT 'active', \`empleadoIDId\` int NOT NULL, UNIQUE INDEX \`IDX_e12875dfb3b1d92d7d7c5377e2\` (\`email\`), UNIQUE INDEX \`REL_02ad0b7429be58c63f029aea5d\` (\`empleadoIDId\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`,
    );
    await queryRunner.query(
      `ALTER TABLE \`diagnostico\` ADD CONSTRAINT \`FK_d105ba7306e8c3ed7bea8737a6d\` FOREIGN KEY (\`detalleHistorialId\`) REFERENCES \`detalle_historial\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE \`stock\` ADD CONSTRAINT \`FK_579a0fda424b09557f1160d942f\` FOREIGN KEY (\`productoId\`) REFERENCES \`producto\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE \`producto\` ADD CONSTRAINT \`FK_e59356436ced5075e8bfb2304c3\` FOREIGN KEY (\`almacenId\`) REFERENCES \`almacen\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE \`detalleVenta\` ADD CONSTRAINT \`FK_8db75873d425c6020dfd0993fc1\` FOREIGN KEY (\`ventaId\`) REFERENCES \`venta\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE \`venta\` ADD CONSTRAINT \`FK_2e24d72d902d89fe4c416e5617e\` FOREIGN KEY (\`clienteId\`) REFERENCES \`cliente\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE \`venta\` ADD CONSTRAINT \`FK_2b5ad7ae1e26a77cf627505f2a5\` FOREIGN KEY (\`encargadoId\`) REFERENCES \`employee\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE \`raza\` ADD CONSTRAINT \`FK_9a85ab15dacd65b129652ad40b2\` FOREIGN KEY (\`tipoAnimalId\`) REFERENCES \`tipo_animal\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE \`paciente\` ADD CONSTRAINT \`FK_9241b5da07025a4aa4b904ffc88\` FOREIGN KEY (\`razaId\`) REFERENCES \`raza\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE \`paciente\` ADD CONSTRAINT \`FK_2adb4e81f710e6e190c18949e7e\` FOREIGN KEY (\`clienteId\`) REFERENCES \`cliente\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE \`historial\` ADD CONSTRAINT \`FK_724c28db9368fb5e0e20def8798\` FOREIGN KEY (\`pacienteId\`) REFERENCES \`paciente\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE \`tratamiento\` ADD CONSTRAINT \`FK_89d0422d07a51bd128c6edd3e35\` FOREIGN KEY (\`detalleHistorialId\`) REFERENCES \`detalle_historial\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE \`detalle_historial\` ADD CONSTRAINT \`FK_04cf873b0dc761326350a946168\` FOREIGN KEY (\`citaId\`) REFERENCES \`cita\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE \`detalle_historial\` ADD CONSTRAINT \`FK_d5fad59d02a1b783ff10617e29d\` FOREIGN KEY (\`historialId\`) REFERENCES \`historial\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE \`cita\` ADD CONSTRAINT \`FK_396805b47d0704f3e6f231b2947\` FOREIGN KEY (\`tipoCitaId\`) REFERENCES \`servicio\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE \`cita\` ADD CONSTRAINT \`FK_718cb8df4add7ddf14a3b00443d\` FOREIGN KEY (\`encargadoId\`) REFERENCES \`employee\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE \`detalleCompra\` ADD CONSTRAINT \`FK_022e09ded54a168a41fec29a586\` FOREIGN KEY (\`ordenId\`) REFERENCES \`ordenCompra\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE \`detalleCompra\` ADD CONSTRAINT \`FK_6fefa4b8bc7c4fcf5df82887c73\` FOREIGN KEY (\`encargadoId\`) REFERENCES \`employee\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE \`detalleCompra\` ADD CONSTRAINT \`FK_e25d011504bceb7ad1cad5bbaa6\` FOREIGN KEY (\`proveedorId\`) REFERENCES \`proveedor\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE \`user\` ADD CONSTRAINT \`FK_02ad0b7429be58c63f029aea5d8\` FOREIGN KEY (\`empleadoIDId\`) REFERENCES \`employee\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`user\` DROP FOREIGN KEY \`FK_02ad0b7429be58c63f029aea5d8\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`detalleCompra\` DROP FOREIGN KEY \`FK_e25d011504bceb7ad1cad5bbaa6\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`detalleCompra\` DROP FOREIGN KEY \`FK_6fefa4b8bc7c4fcf5df82887c73\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`detalleCompra\` DROP FOREIGN KEY \`FK_022e09ded54a168a41fec29a586\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`cita\` DROP FOREIGN KEY \`FK_718cb8df4add7ddf14a3b00443d\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`cita\` DROP FOREIGN KEY \`FK_396805b47d0704f3e6f231b2947\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`detalle_historial\` DROP FOREIGN KEY \`FK_d5fad59d02a1b783ff10617e29d\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`detalle_historial\` DROP FOREIGN KEY \`FK_04cf873b0dc761326350a946168\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`tratamiento\` DROP FOREIGN KEY \`FK_89d0422d07a51bd128c6edd3e35\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`historial\` DROP FOREIGN KEY \`FK_724c28db9368fb5e0e20def8798\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`paciente\` DROP FOREIGN KEY \`FK_2adb4e81f710e6e190c18949e7e\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`paciente\` DROP FOREIGN KEY \`FK_9241b5da07025a4aa4b904ffc88\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`raza\` DROP FOREIGN KEY \`FK_9a85ab15dacd65b129652ad40b2\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`venta\` DROP FOREIGN KEY \`FK_2b5ad7ae1e26a77cf627505f2a5\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`venta\` DROP FOREIGN KEY \`FK_2e24d72d902d89fe4c416e5617e\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`detalleVenta\` DROP FOREIGN KEY \`FK_8db75873d425c6020dfd0993fc1\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`producto\` DROP FOREIGN KEY \`FK_e59356436ced5075e8bfb2304c3\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`stock\` DROP FOREIGN KEY \`FK_579a0fda424b09557f1160d942f\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`diagnostico\` DROP FOREIGN KEY \`FK_d105ba7306e8c3ed7bea8737a6d\``,
    );
    await queryRunner.query(
      `DROP INDEX \`REL_02ad0b7429be58c63f029aea5d\` ON \`user\``,
    );
    await queryRunner.query(
      `DROP INDEX \`IDX_e12875dfb3b1d92d7d7c5377e2\` ON \`user\``,
    );
    await queryRunner.query(`DROP TABLE \`user\``);
    await queryRunner.query(`DROP TABLE \`employee\``);
    await queryRunner.query(`DROP TABLE \`detalleCompra\``);
    await queryRunner.query(`DROP TABLE \`proveedor\``);
    await queryRunner.query(`DROP TABLE \`servicioExterno\``);
    await queryRunner.query(
      `DROP INDEX \`IDX_3924592bc779c198b05f55d1bb\` ON \`ordenCompra\``,
    );
    await queryRunner.query(`DROP TABLE \`ordenCompra\``);
    await queryRunner.query(`DROP TABLE \`cita\``);
    await queryRunner.query(
      `DROP INDEX \`REL_04cf873b0dc761326350a94616\` ON \`detalle_historial\``,
    );
    await queryRunner.query(`DROP TABLE \`detalle_historial\``);
    await queryRunner.query(`DROP TABLE \`tratamiento\``);
    await queryRunner.query(
      `DROP INDEX \`REL_724c28db9368fb5e0e20def879\` ON \`historial\``,
    );
    await queryRunner.query(
      `DROP INDEX \`IDX_3aa6b2c7ed5322b45b599411b2\` ON \`historial\``,
    );
    await queryRunner.query(`DROP TABLE \`historial\``);
    await queryRunner.query(
      `DROP INDEX \`IDX_7da32c5e4bc3f5356187b8a1cc\` ON \`paciente\``,
    );
    await queryRunner.query(`DROP TABLE \`paciente\``);
    await queryRunner.query(`DROP TABLE \`raza\``);
    await queryRunner.query(`DROP TABLE \`tipo_animal\``);
    await queryRunner.query(`DROP TABLE \`cliente\``);
    await queryRunner.query(`DROP TABLE \`venta\``);
    await queryRunner.query(`DROP TABLE \`detalleVenta\``);
    await queryRunner.query(
      `DROP INDEX \`IDX_4ecaa777d3efc10b5a6327cfe4\` ON \`producto\``,
    );
    await queryRunner.query(`DROP TABLE \`producto\``);
    await queryRunner.query(`DROP TABLE \`stock\``);
    await queryRunner.query(
      `DROP INDEX \`IDX_c6032ddff0be3482f0e46b8747\` ON \`almacen\``,
    );
    await queryRunner.query(`DROP TABLE \`almacen\``);
    await queryRunner.query(
      `DROP INDEX \`REL_d105ba7306e8c3ed7bea8737a6\` ON \`diagnostico\``,
    );
    await queryRunner.query(`DROP TABLE \`diagnostico\``);
    await queryRunner.query(`DROP TABLE \`servicio\``);
  }
}
