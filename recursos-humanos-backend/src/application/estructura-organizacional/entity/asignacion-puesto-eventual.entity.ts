import { AuditoriaEntity } from '../../../common/entity/auditoria.entity'
import { Usuario } from '../../../core/usuario/entity/usuario.entity'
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
import { PuestoEventual } from './puesto-eventual.entity'
import { Status } from '../../../common/constants'
import { UtilService } from '../../../common/lib/util.service'
import { Flujo } from '../../../application/aprobacion/entity/flujo.entity'

export const AsignacionPuestoEventualEstado = {
  ACTIVE: Status.ACTIVE,
  INACTIVE: Status.INACTIVE,
}

@Check(UtilService.buildStatusCheck(AsignacionPuestoEventualEstado))
@Entity({
  name: 'asignaciones_puestos_eventuales',
  schema: process.env.DB_SCHEMA_GESTIONES,
})
export class AsignacionPuestoEventual extends AuditoriaEntity {
  @PrimaryGeneratedColumn({
    type: 'bigint',
    name: 'id',
    comment: 'Clave primaria de la tabla AsignacionPuestoEventual',
  })
  id: string

  @Column({
    name: 'id_puesto_eventual',
    type: 'bigint',
  })
  idPuestoEventual: string

  @Column({
    name: 'id_usuario',
    type: 'bigint',
  })
  idUsuario: string

  @Column({ name: 'fecha_inicio', type: 'date', nullable: true })
  fechaInicio: Date

  @Column({ name: 'fecha_fin', type: 'date', nullable: true })
  fechaFin: Date

  @ManyToOne(
    () => PuestoEventual,
    (puestoEventual) => puestoEventual.asignacionPuestoEventual
  )
  @JoinColumn({ name: 'id_puesto_eventual', referencedColumnName: 'id' })
  puestoEventual: PuestoEventual

  @ManyToOne(() => Usuario, (usuario) => usuario.asignacionPuesto, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'id_usuario', referencedColumnName: 'id' })
  usuario: Usuario

  @OneToMany(() => Flujo, (flujo) => flujo.asignacionPuestoEventual)
  flujo: Flujo[]

  constructor(data?: Partial<AsignacionPuestoEventual>) {
    super(data)
  }

  @BeforeInsert()
  insertarEstado() {
    this.estado = this.estado || AsignacionPuestoEventualEstado.ACTIVE
  }
}
