import {
  BeforeInsert,
  Check,
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm'
import dotenv from 'dotenv'
import { RefreshTokens } from './refreshTokens.entity'
import { AuditoriaEntity } from 'src/common/entity/auditoria.entity'
import { UtilService } from 'src/common/lib/util.service'
import { StatusTokensProcesados } from '../../../common/constants/index'

dotenv.config()
const TokensProcesadosEstado = { ...StatusTokensProcesados }

@Check(UtilService.buildStatusCheck(TokensProcesadosEstado))
@Entity({ schema: process.env.DB_SCHEMA_USUARIOS, name: 'tokens_procesados' })
export class TokensProcesados extends AuditoriaEntity {
  @PrimaryGeneratedColumn({
    type: 'bigint',
    name: 'id',
    comment: 'Clave primaria de la tabla tokens refrescados',
  })
  id: string

  @Column({
    type: 'text',
    comment: 'token a ser procesado',
  })
  token: string

  @Column({
    name: 'contador',
    type: 'int',
    comment: 'Contador de token usuado',
  })
  contador: number

  @Column({
    name: 'hash_token',
    type: 'text',
    comment: 'Tercera parte del token su hash',
  })
  hashToken: string

  @Column({
    name: 'accion',
    length: 255,
    type: 'varchar',
    comment: 'Accion con la que se proceso el token',
  })
  accion: string

  @Column({
    name: 'id_refresh_token',
    nullable: true,
    comment: 'Clave foranea que referencia la tabla de Refresh Token',
  })
  idRefreshToken?: string | null

  @ManyToOne(
    () => RefreshTokens,
    (refreshTokens) => refreshTokens.tokensProcesados,
    {
      onDelete: 'CASCADE',
    }
  )
  @JoinColumn({ name: 'id_refresh_token', referencedColumnName: 'id' })
  refreshToken: RefreshTokens

  @BeforeInsert()
  insertarEstado() {
    this.estado = this.estado || TokensProcesadosEstado.ACTIVE
  }

  constructor(data?: Partial<TokensProcesados>) {
    super(data)
  }
}
