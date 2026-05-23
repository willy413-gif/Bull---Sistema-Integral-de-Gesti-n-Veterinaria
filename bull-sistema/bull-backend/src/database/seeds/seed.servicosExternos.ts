/* eslint-disable @typescript-eslint/no-unsafe-argument */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-floating-promises */
import * as fs from 'fs';
import { MigrationDataSource } from '../mysql-migration.config';
import { ServicioExterno } from '@/features/servicio-externo/entity/serviciocExterno.entity';

(async () => {
  await MigrationDataSource.initialize();
  const repo = MigrationDataSource.getRepository(ServicioExterno);
  const jsonData = fs.readFileSync(
    'src/database/seeds/data/serviciosExternos.data.json',
    'utf-8',
  );
  const serviciosExternos = JSON.parse(jsonData);

  for (const item of serviciosExternos) {
    const servicioData = {
      ...item,
    };
    await repo.save(repo.create(servicioData));
    console.log(`✅ Insertado: ${item.nombre}`);
  }

  await MigrationDataSource.destroy();
})();
