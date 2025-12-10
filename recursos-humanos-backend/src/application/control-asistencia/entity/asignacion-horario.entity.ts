import { Usuario } from '../../../core/usuario/entity/usuario.entity'
import { UtilService } from '../../../common/lib/util.service'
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
import { AuditoriaEntity } from '../../../common/entity/auditoria.entity'
import { Status } from '../../../common/constants'
import { Horario } from './horario.entity'

dotenv.config()
export const AsignacionHorarioEstado = {
  ACTIVE: Status.ACTIVE,
  INACTIVE: Status.INACTIVE,
}

@Check(UtilService.buildStatusCheck(AsignacionHorarioEstado))
@Entity({
  name: 'asignaciones_horarios',
  schema: process.env.DB_SCHEMA_ASISTENCIAS,
})
export class AsignacionHorario extends AuditoriaEntity {
  @PrimaryGeneratedColumn({ type: 'bigint', name: 'id' })
  id: string

  @Column({ type: 'bool' })
  lunes: boolean

  @Column({ type: 'bool' })
  martes: boolean

  @Column({ type: 'bool' })
  miercoles: boolean

  @Column({ type: 'bool' })
  jueves: boolean

  @Column({ type: 'bool' })
  viernes: boolean

  @Column({ type: 'bool' })
  sabado: boolean

  @Column({ type: 'bool' })
  domingo: boolean

  @Column({ type: 'int' })
  prioritario: number

  @Column({
    name: 'id_horarios',
    type: 'bigint',
    nullable: false,
  })
  idHorarios: string

  @Column({
    name: 'id_usuarios',
    type: 'bigint',
    nullable: false,
  })
  idUsuarios: string

  @ManyToOne(() => Horario, (horario) => horario.asignacionesHorarios)
  @JoinColumn({
    name: 'id_horarios',
    referencedColumnName: 'id',
  })
  horario: Horario

  @ManyToOne(() => Usuario, (usuario) => usuario.asignacionesHorarios)
  @JoinColumn({
    name: 'id_usuarios',
    referencedColumnName: 'id',
  })
  usuario: Usuario

  constructor(data?: Partial<AsignacionHorario>) {
    super(data)
  }

  @BeforeInsert()
  insertarEstado() {
    this.estado = this.estado || AsignacionHorarioEstado.ACTIVE
  }
}
