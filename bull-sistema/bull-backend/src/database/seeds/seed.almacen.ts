/* eslint-disable @typescript-eslint/no-unsafe-argument */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-floating-promises */
import * as fs from 'fs';
import { MigrationDataSource } from '../mysql-migration.config';
import { Almacen } from '@/features/almacen/entity/almacen.entity';

(async () => {
  await MigrationDataSource.initialize();
  const repo = MigrationDataSource.getRepository(Almacen);
  const jsonData = fs.readFileSync(
    'src/database/seeds/data/almacen.data.json',
    'utf-8',
  );
  const almacenes = JSON.parse(jsonData);

  for (const item of almacenes) {
    const exists = await repo.findOneBy({ codigo: item.codigo });
    if (!exists) {
      const almacenData = {
        ...item,
        fechaCreacion: new Date(item.fechaCreacion),
      };
      await repo.save(repo.create(almacenData));
      console.log(`✅ Insertado: ${item.codigo}`);
    }
  }

  await MigrationDataSource.destroy();
})();
