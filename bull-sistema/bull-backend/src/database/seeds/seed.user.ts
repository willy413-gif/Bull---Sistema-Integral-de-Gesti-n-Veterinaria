/* eslint-disable @typescript-eslint/no-unsafe-argument */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-floating-promises */
import * as fs from 'fs';
import * as argon2 from 'argon2';
import { MigrationDataSource } from '../mysql-migration.config';
import { User } from '@/features/user/entity/user.entity';

(async () => {
  await MigrationDataSource.initialize();
  const repo = MigrationDataSource.getRepository(User);
  const jsonData = fs.readFileSync(
    'src/database/seeds/data/user.data.json',
    'utf-8',
  );
  const users = JSON.parse(jsonData);

  for (const item of users) {
    const exists = await repo.findOneBy({ email: item.email });
    if (!exists) {
      const hashedPassword = await argon2.hash(item.password);
      const userData = { ...item, password: hashedPassword };
      await repo.save(repo.create(userData));
      console.log(`✅ Insertado: ${item.email}`);
    }
  }

  await MigrationDataSource.destroy();
})();
