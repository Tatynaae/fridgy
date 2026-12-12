
import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddUserTokenVersion1797070000001
  implements MigrationInterface
{
  name = 'AddUserTokenVersion1797070000001';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "users"
      ADD COLUMN "token_version" integer NOT NULL DEFAULT 0
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "users"
      DROP COLUMN "token_version"
    `);
  }
}
