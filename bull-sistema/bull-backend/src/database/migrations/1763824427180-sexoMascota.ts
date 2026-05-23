import { MigrationInterface, QueryRunner } from 'typeorm';

export class SexoMascota1763824427180 implements MigrationInterface {
  name = 'SexoMascota1763824427180';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`paciente\` CHANGE \`sexo\` \`sexo\` enum ('Macho', 'Hembra') NOT NULL`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`paciente\` CHANGE \`sexo\` \`sexo\` enum ('hombre', 'femenino', 'otro') NOT NULL`,
    );
  }
}
