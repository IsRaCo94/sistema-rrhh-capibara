import {
  BeforeInsert,
  Check,
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm'
import dotenv from 'dotenv'
import { UtilService } from 'src/common/lib/util.service'
import { NivelEstado } from '../constants'
import { Gestion } from '../../gestion/entity'
import { UnidadOrganizacional } from '../../unidad-organizacional/entity'
import { AuditoriaEntity } from 'src/common/entity/auditoria.entity'

dotenv.config()

@Check(UtilService.buildStatusCheck(NivelEstado))
@Entity({
  name: 'niveles',
  schema: process.env.DB_SCHEMA_ADMINISTRACION,
})
export class Nivel extends AuditoriaEntity {
  @PrimaryGeneratedColumn({
    type: 'bigint',
    name: 'id',
    comment: 'Clave primaria de la tabla niveles',
  })
  id: string

  @Column({
    type: 'uuid',
    name: 'uuid',
    comment: 'UUID de la EscalaSalarial',
  })
  uuid: string

  @Column({
    name: 'nombre',
    type: 'varchar',
    nullable: false,
  })
  nombre: string

  @Column({
    name: 'grado',
    type: 'integer',
    nullable: false,
  })
  grado: number

  @Column({
    name: 'id_gestion',
    type: 'bigint',
    nullable: false,
  })
  idGestion: string

  @ManyToOne(() => Gestion, (gestion) => gestion.niveles)
  @JoinColumn({
    name: 'id_gestion',
    referencedColumnName: 'id',
  })
  gestion: Gestion

  @OneToMany(
    () => UnidadOrganizacional,
    (unidadOrganizacional) => unidadOrganizacional.nivel
  )
  unidadOrganizacional: UnidadOrganizacional[]
  constructor(data?: Partial<Nivel>) {
    super(data)
  }
  @BeforeInsert()
  insertarEstado() {
    this.estado = this.estado || NivelEstado.ACTIVO
  }
}
