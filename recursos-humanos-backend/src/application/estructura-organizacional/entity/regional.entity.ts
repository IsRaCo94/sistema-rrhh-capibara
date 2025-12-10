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
import { Status } from '../../../common/constants'
import { UtilService } from '../../../common/lib/util.service'
import { AuditoriaEntity } from '../../../common/entity/auditoria.entity'
import { Gestion } from './gestion.entity'
import { UnidadOrganizacional } from './unidad-organizacional.entity'

dotenv.config()

export const RegionalEstado = {
  ACTIVO: Status.ACTIVE,
  INACTIVO: Status.INACTIVE,
}

@Check(UtilService.buildStatusCheck(RegionalEstado))
@Entity({
  name: 'regionales',
  schema: process.env.DB_SCHEMA_GESTIONES,
})
export class Regional extends AuditoriaEntity {
  @PrimaryGeneratedColumn({
    type: 'bigint',
    name: 'id',
    comment: 'Clave primaria de la tabla Regional',
  })
  id: string

  @Column({
    type: 'uuid',
    name: 'uuid',
    comment: 'UUID de la EscalaSalarial',
  })
  uuid: string

  @Column({
    length: 150,
    type: 'varchar',
    comment: 'Nombre de la regional',
  })
  nombre: string

  @Column({
    length: 20,
    type: 'varchar',
    comment: 'Sigla de la regional',
  })
  sigla: string

  @Column({
    length: 15,
    type: 'varchar',
    comment: 'Color de regional',
  })
  color: string

  @Column({
    name: 'id_gestion',
    type: 'bigint',
  })
  idGestion: string

  @ManyToOne(() => Gestion, (gestion) => gestion.regionales)
  @JoinColumn({
    name: 'id_gestion',
    referencedColumnName: 'id',
  })
  gestion: Gestion

  @OneToMany(
    () => UnidadOrganizacional,
    (unidadOrganizacional) => unidadOrganizacional.regional
  )
  unidadOrganizacional: UnidadOrganizacional[]

  constructor(data?: Partial<Regional>) {
    super(data)
  }

  @BeforeInsert()
  insertarEstado() {
    this.estado = this.estado || RegionalEstado.ACTIVO
  }
}
