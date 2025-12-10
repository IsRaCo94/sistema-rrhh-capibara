import {
  BeforeInsert,
  Check,
  Column,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm'
import dotenv from 'dotenv'
import { Status } from '../../../common/constants'
import { UtilService } from '../../../common/lib/util.service'
import { AuditoriaEntity } from '../../../common/entity/auditoria.entity'
import { EscalaSalarial } from './escala-salarial.entity'
import { UnidadOrganizacional } from './unidad-organizacional.entity'
import { Regional } from './regional.entity'
import { Nivel } from './nivel.entity'
import { Documento } from '../../../application/solicitud-salida/entities/documento.entity'

dotenv.config()

export const GestionEstado = {
  ACTIVO: Status.ACTIVE,
  INACTIVO: Status.INACTIVE,
}

@Check(UtilService.buildStatusCheck(GestionEstado))
@Entity({
  name: 'gestiones',
  schema: process.env.DB_SCHEMA_GESTIONES,
})
export class Gestion extends AuditoriaEntity {
  @PrimaryGeneratedColumn({
    type: 'bigint',
    name: 'id',
    comment: 'Clave primaria de la tabla gestiones',
  })
  id: string

  @Column({
    name: 'version',
    type: 'integer',
    nullable: false,
  })
  version: number

  @Column({
    name: 'tipo',
    length: 30,
    type: 'varchar',
    nullable: false,
  })
  tipo: string

  @Column({
    name: 'periodo',
    length: 10,
    type: 'varchar',
    nullable: false,
  })
  periodo: string

  @OneToMany(() => Nivel, (nivel) => nivel.gestion)
  niveles: Nivel[]

  @OneToMany(
    () => UnidadOrganizacional,
    (unidadOrganizacional) => unidadOrganizacional.gestion
  )
  unidadOrganizacional: UnidadOrganizacional[]

  @OneToMany(() => EscalaSalarial, (escalaSalarial) => escalaSalarial.gestion)
  escalaSalarial: EscalaSalarial[]

  @OneToMany(() => Regional, (regional) => regional.gestion)
  regionales: Regional[]

  @OneToMany(() => Documento, (documento) => documento.gestion)
  documento: Documento[]

  constructor(data?: Partial<Gestion>) {
    super(data)
  }

  @BeforeInsert()
  insertarEstado() {
    this.estado = this.estado || GestionEstado.ACTIVO
  }
}
