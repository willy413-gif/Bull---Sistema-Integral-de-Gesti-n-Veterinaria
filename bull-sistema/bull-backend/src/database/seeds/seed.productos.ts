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

(async () => {
  await MigrationDataSource.initialize();
  const repo = MigrationDataSource.getRepository(Producto);
  const almacenRepo = MigrationDataSource.getRepository(Almacen);
  const jsonData = fs.readFileSync(
    'src/database/seeds/data/producto.data.json',
    'utf-8',
  );
  const productos = JSON.parse(jsonData);

  for (const item of productos) {
    const exists = await repo.findOneBy({ codigo: item.codigo });
    if (!exists) {
      // Buscar el almacén por ID
      const almacen = await almacenRepo.findOneBy({ id: item.almacenId });
      if (!almacen) {
        console.log(
          `❌ Almacén con ID ${item.almacenId} no encontrado para producto ${item.codigo}`,
        );
        continue;
      }
      const { almacenId, ...productoData } = item;
      const producto = repo.create({
        ...productoData,
        almacen: almacen,
      });
      await repo.save(producto);
      console.log(`✅ Insertado: ${item.codigo}`);
    }
  }
  await MigrationDataSource.destroy();
})();
