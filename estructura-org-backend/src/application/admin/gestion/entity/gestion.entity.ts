import dotenv from 'dotenv'
import { AuditoriaEntity } from 'src/common/entity/auditoria.entity'
import { UtilService } from 'src/common/lib/util.service'
import {
  BeforeInsert,
  Check,
  Column,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm'
import { GestionEstado } from '../constant'
import { EscalaSalarial } from '../../escala-salarial/entity'
import { Regional } from '../../regionales/entity'
import { UnidadOrganizacional } from '../../unidad-organizacional/entity'
import { TipoEntidad } from 'src/common/constants'
import { Nivel } from '../../niveles/entities/nivel.entity'

dotenv.config()

@Check(UtilService.buildStatusCheck(GestionEstado))
@Check(UtilService.buildCheck('tipo', TipoEntidad))
@Entity({
  name: 'gestiones',
  schema: process.env.DB_SCHEMA_ADMINISTRACION,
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

  @OneToMany(
    () => UnidadOrganizacional,
    (unidadOrganizacional) => unidadOrganizacional.gestion
  )
  unidadOrganizacional: UnidadOrganizacional[]

  @OneToMany(() => EscalaSalarial, (escalaSalarial) => escalaSalarial.gestion)
  escalaSalarial: EscalaSalarial[]

  @OneToMany(() => Regional, (regional) => regional.gestion)
  regionales: Regional[]

  @OneToMany(() => Nivel, (nivel) => nivel.gestion)
  niveles: Nivel[]

  constructor(data?: Partial<Gestion>) {
    super(data)
  }

  @BeforeInsert()
  insertarEstado() {
    this.estado = this.estado || GestionEstado.ACTIVO
  }
}
