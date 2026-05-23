/* eslint-disable @typescript-eslint/no-unsafe-argument */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-floating-promises */
import * as fs from 'fs';
import { MigrationDataSource } from '../mysql-migration.config';
import { Employee } from '../../features/employee/entity/employee.entity';

(async () => {
  await MigrationDataSource.initialize();
  const repo = MigrationDataSource.getRepository(Employee);
  const jsonData = fs.readFileSync(
    'src/database/seeds/data/empleado.data.json',
    'utf-8',
  );
  const empleados = JSON.parse(jsonData);

  for (const item of empleados) {
    const exists = await repo.findOneBy({ dni: item.dni });
    if (!exists) {
      await repo.save(repo.create(item));
      console.log(`✅ Insertado: ${item.nombre}`);
    }
  }

  await MigrationDataSource.destroy();
})();
