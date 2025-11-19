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
import { RegionalEstado } from '../constant'
import { UtilService } from 'src/common/lib/util.service'
import { AuditoriaEntity } from 'src/common/entity/auditoria.entity'
import { UnidadOrganizacional } from '../../unidad-organizacional/entity'
import { Gestion } from '../../gestion/entity'

dotenv.config()
@Check(UtilService.buildStatusCheck(RegionalEstado))
@Entity({
  name: 'regionales',
  schema: process.env.DB_SCHEMA_ADMINISTRACION,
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
    comment: 'UUID de la reginales',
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
    /*
    if (!this.uuid) {
      this.uuid = TextService.generateUuid()
    }
    */
  }

  @BeforeInsert()
  insertarEstado() {
    this.estado = this.estado || RegionalEstado.ACTIVO
  }
}
