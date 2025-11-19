import { MigrationInterface, QueryRunner } from 'typeorm'

export class CreateTableTokensRefrescados1727712255393
  implements MigrationInterface
{
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS usuarios.tokens_procesados (
	    "_estado" varchar(30) NOT NULL,
	    "_transaccion" varchar(30) NOT NULL,
	    "_usuario_creacion" int8 NOT NULL,
	    "_fecha_creacion" timestamp NOT NULL DEFAULT now(),
	    "_usuario_modificacion" int8 NULL,
	    "_fecha_modificacion" timestamp NULL DEFAULT now(),
	    id bigserial NOT NULL,
	    "token" text NOT NULL,
	    contador int4 NOT NULL,
	    hash_token text NOT NULL,
	    accion varchar(255) NOT NULL,
	    id_refresh_token varchar NULL,
	    CONSTRAINT "CHK_3c4d6b38f1985051b0ea3da6f5" CHECK (((_estado)::text = ANY (ARRAY[('CREADO'::character varying)::text, ('ACTIVO'::character varying)::text, ('INACTIVO'::character varying)::text, ('PENDIENTE'::character varying)::text]))),
	    CONSTRAINT "PK_fd090d432d6198377970394d80a" PRIMARY KEY (id),
	    CONSTRAINT "FK_e885f688427fb53397735277916" FOREIGN KEY (id_refresh_token) REFERENCES usuarios.refresh_tokens(id) ON DELETE CASCADE
    );
    `)
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  public async down(queryRunner: QueryRunner): Promise<void> {}
}
