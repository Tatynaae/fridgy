
import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddPasswordResetTokenUserRelation1797070000002
  implements MigrationInterface
{
  name = 'AddPasswordResetTokenUserRelation1797070000002';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "password_reset_tokens"
      ADD CONSTRAINT "FK_password_reset_tokens_user"
      FOREIGN KEY ("user_id")
      REFERENCES "users"("id")
      ON DELETE CASCADE
    `);

    await queryRunner.query(`
      CREATE INDEX "IDX_password_reset_tokens_user"
      ON "password_reset_tokens" ("user_id")
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DROP INDEX "IDX_password_reset_tokens_user"
    `);

    await queryRunner.query(`
      ALTER TABLE "password_reset_tokens"
      DROP CONSTRAINT "FK_password_reset_tokens_user"
    `);
  }
}
