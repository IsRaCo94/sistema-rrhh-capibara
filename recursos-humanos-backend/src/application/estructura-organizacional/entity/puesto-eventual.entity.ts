import { Status } from '../../../common/constants'
import { AuditoriaEntity } from '../../../common/entity/auditoria.entity'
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
import { UnidadOrganizacional } from './unidad-organizacional.entity'
import { AsignacionPuestoEventual } from './asignacion-puesto-eventual.entity'
import { EscalaSalarial } from './escala-salarial.entity'

export const PuestoEventualEstado = {
  ACTIVO: Status.ACTIVE,
  INACTIVO: Status.INACTIVE,
}

@Check(UtilService.buildStatusCheck(PuestoEventualEstado))
@Entity({
  name: 'puestos_eventuales',
  schema: process.env.DB_SCHEMA_GESTIONES,
})
export class PuestoEventual extends AuditoriaEntity {
  @PrimaryGeneratedColumn({
    type: 'bigint',
    name: 'id',
    comment: 'Clave primaria de la tabla PuestoEventual',
  })
  id: string

  @Column({ width: 255, type: 'varchar' })
  nombre: string

  @Column({ name: 'tipo_puesto', width: 200, type: 'varchar' })
  tipoPuesto: string

  @Column({
    name: 'id_unidad_organizacional',
    type: 'bigint',
  })
  idUnidadOrganizacional: string

  @Column({
    name: 'id_escala_salarial',
    type: 'bigint',
  })
  idEscalaSalarial: string

  @ManyToOne(
    () => EscalaSalarial,
    (escalaSalarial) => escalaSalarial.puestosEventuales
  )
  @JoinColumn({
    name: 'id_escala_salarial',
    referencedColumnName: 'id',
  })
  escalaSalarial: EscalaSalarial

  @ManyToOne(
    () => UnidadOrganizacional,
    (unidadOrganizacional) => unidadOrganizacional.puestosEventuales
  )
  @JoinColumn({
    name: 'id_unidad_organizacional',
    referencedColumnName: 'id',
  })
  unidadOrganizacional: UnidadOrganizacional

  @OneToMany(
    () => AsignacionPuestoEventual,
    (asignacionPuestoEventual) => asignacionPuestoEventual.puestoEventual
  )
  asignacionPuestoEventual: AsignacionPuestoEventual[]

  constructor(data?: Partial<PuestoEventual>) {
    super(data)
  }

  @BeforeInsert()
  insertarEstado() {
    this.estado = this.estado || PuestoEventualEstado.ACTIVO
  }
}
