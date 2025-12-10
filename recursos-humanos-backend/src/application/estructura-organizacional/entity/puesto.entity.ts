import { UtilService } from '../../../common/lib/util.service'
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
import { AuditoriaEntity } from '../../../common/entity/auditoria.entity'
import { Status } from '../../../common/constants'
import { UnidadOrganizacional } from './unidad-organizacional.entity'
import { EscalaSalarial } from './escala-salarial.entity'
import { AsignacionPuesto } from './asignacion-puesto.entity'

dotenv.config()

export const PuestoEstado = {
  ACTIVO: Status.ACTIVE,
  INACTIVO: Status.INACTIVE,
}

@Check(UtilService.buildStatusCheck(PuestoEstado))
@Entity({
  name: 'puestos',
  schema: process.env.DB_SCHEMA_GESTIONES,
})
export class Puesto extends AuditoriaEntity {
  @PrimaryGeneratedColumn({
    type: 'bigint',
    name: 'id',
    comment: 'Clave primaria de la tabla Puesto',
  })
  id: string

  @Column({
    type: 'uuid',
    name: 'uuid',
    comment: 'UUID del puesto',
  })
  uuid: string

  @Column({ width: 255, type: 'varchar' })
  nombre: string

  @Column({
    name: 'id_unidad_organizacional',
    type: 'bigint',
  })
  idUnidadOrganizacional: string

  @ManyToOne(
    () => UnidadOrganizacional,
    (unidadOrganizacional) => unidadOrganizacional.puestos
  )
  @JoinColumn({
    name: 'id_unidad_organizacional',
    referencedColumnName: 'id',
  })
  unidadOrganizacional: UnidadOrganizacional

  @Column({
    name: 'id_escala_salarial',
    type: 'bigint',
  })
  idEscalaSalarial: string

  @ManyToOne(() => EscalaSalarial, (escalaSalarial) => escalaSalarial.puestos)
  @JoinColumn({
    name: 'id_escala_salarial',
    referencedColumnName: 'id',
  })
  escalaSalarial: EscalaSalarial

  @OneToMany(
    () => AsignacionPuesto,
    (asignacionPuesto) => asignacionPuesto.puesto,
    { nullable: true, onDelete: 'CASCADE' }
  )
  asignacionesPuestos?: AsignacionPuesto[]

  constructor(data?: Partial<Puesto>) {
    super(data)
  }

  @BeforeInsert()
  insertarEstado() {
    this.estado = this.estado || PuestoEstado.ACTIVO
  }
}
