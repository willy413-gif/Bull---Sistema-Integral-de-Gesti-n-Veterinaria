/* eslint-disable @typescript-eslint/no-unsafe-argument */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-floating-promises */
import * as fs from 'fs';
import { MigrationDataSource } from '../mysql-migration.config';
import { Cliente } from '@/features/cliente/entity/cliente.entity';

(async () => {
  await MigrationDataSource.initialize();
  const repo = MigrationDataSource.getRepository(Cliente);
  const jsonData = fs.readFileSync(
    'src/database/seeds/data/cliente.data.json',
    'utf-8',
  );
  const clientes = JSON.parse(jsonData);

  for (const item of clientes) {
    const exists = await repo.findOneBy({ docIdentidad: item.docIdentidad });
    if (!exists) {
      await repo.save(repo.create(item));
      console.log(`✅ Insertado: ${item.nombre}`);
    }
  }

  await MigrationDataSource.destroy();
})();
