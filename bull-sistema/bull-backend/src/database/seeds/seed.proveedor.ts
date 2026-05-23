/* eslint-disable @typescript-eslint/no-unsafe-argument */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-floating-promises */
import * as fs from 'fs';
import { MigrationDataSource } from '../mysql-migration.config';
import { Proveedor } from '@/features/proveedor/entity/proveedor.entity';

(async () => {
  await MigrationDataSource.initialize();
  const repo = MigrationDataSource.getRepository(Proveedor);
  const jsonData = fs.readFileSync(
    'src/database/seeds/data/proveedor.data.json',
    'utf-8',
  );
  const proveedores = JSON.parse(jsonData);

  for (const item of proveedores) {
    const exists = await repo.findOneBy({ docIdentidad: item.docIdentidad });
    if (!exists) {
      await repo.save(repo.create(item));
      console.log(`✅ Insertado: ${item.nombre}`);
    }
  }

  await MigrationDataSource.destroy();
})();
