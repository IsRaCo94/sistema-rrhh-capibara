import { UtilService } from '../../../common/lib/util.service'
import {
  BeforeInsert,
  Check,
  Column,
  Entity,
  JoinColumn,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm'
import dotenv from 'dotenv'
import { AuditoriaEntity } from '../../../common/entity/auditoria.entity'
import { Status } from '../../../common/constants'
import { Periodo } from './periodo.entity'
import { AsignacionHorario } from './asignacion-horario.entity'
import { Asistencia } from './asistencia.entity'

dotenv.config()
export const HorarioEstado = {
  ACTIVE: Status.ACTIVE,
  INACTIVE: Status.INACTIVE,
}

@Check(UtilService.buildStatusCheck(HorarioEstado))
@Entity({ name: 'horarios', schema: process.env.DB_SCHEMA_ASISTENCIAS })
export class Horario extends AuditoriaEntity {
  @PrimaryGeneratedColumn({ type: 'bigint', name: 'id' })
  id: string

  @Column({ length: 255, type: 'varchar' })
  descripcion: string

  @Column({ length: 40, type: 'varchar' })
  nombre: string

  @Column({ length: 20, type: 'varchar' })
  modalidad: string

  @Column({ length: 255, type: 'varchar' })
  respaldo: string

  @Column({ name: 'cantidad_periodos', type: 'int' })
  cantidadPeriodos: number

  @Column({ name: 'fecha_inicio', type: 'date' })
  fechaInicio: string

  @Column({ name: 'fecha_fin', type: 'date', nullable: true })
  fechaFin: string | null

  @Column({
    name: 'es_refrigerio',
    type: 'bool',
    default: false,
  })
  esRefrigerio: boolean

  @Column({
    type: 'varchar',
    length: 5,
    default: '12:30',
    name: 'hora_corte',
    nullable: true,
  })
  horaCorte?: string

  @Column({
    comment:
      'Indica si el horario es el horario principal/horario por defecto o no',
    name: 'es_principal',
    type: 'bool',
    default: false,
    nullable: true,
  })
  esPrincipal: boolean

  @Column({ name: 'horas_trabajo', type: 'int', nullable: true, default: null })
  horasTrabajo: number

  constructor(data?: Partial<Horario>) {
    super(data)
  }

  @OneToMany(() => Periodo, (periodo) => periodo.horario)
  @JoinColumn({
    name: 'id_periodo',
    referencedColumnName: 'id',
  })
  periodos: Periodo[]

  @OneToMany(() => Asistencia, (asistencia) => asistencia.idHorario, {
    nullable: true,
  })
  asistencia: Asistencia[]

  @OneToMany(
    () => AsignacionHorario,
    (asignacionHorario) => asignacionHorario.horario
  )
  asignacionesHorarios: AsignacionHorario[]

  @BeforeInsert()
  insertarEstado() {
    this.estado = this.estado || HorarioEstado.ACTIVE
  }
}
