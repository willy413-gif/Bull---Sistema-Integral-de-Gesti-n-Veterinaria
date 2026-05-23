/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-unsafe-argument */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-floating-promises */
import * as fs from 'fs';
import { MigrationDataSource } from '../mysql-migration.config';
import { Producto } from '@/features/producto/entity/producto.entity';
import { Almacen } from '@/features/almacen/entity/almacen.entity';
import { Servicio } from '@/features/servicio/entity/servicio.entity';

(async () => {
  await MigrationDataSource.initialize();
  const repo = MigrationDataSource.getRepository(Servicio);
  const jsonData = fs.readFileSync(
    'src/database/seeds/data/servicio.data.json',
    'utf-8',
  );
  const servicios = JSON.parse(jsonData);

  for (const item of servicios) {
    const exists = await repo.findOneBy({ codigo: item.codigo });
    if (!exists) {
      const servicio = repo.create({
        ...item,
      });
      await repo.save(servicio);
      console.log(`✅ Insertado: ${item.codigo}`);
    }
  }
  await MigrationDataSource.destroy();
})();
