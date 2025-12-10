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
  Unique,
} from 'typeorm'
import dotenv from 'dotenv'
import { AuditoriaEntity } from '../../../common/entity/auditoria.entity'
import { Status } from '../../../common/constants'
import { Registro } from './registro.entity'
import { Usuario } from '../../../core/usuario/entity/usuario.entity'
import { FechaCorte } from './fecha-corte.entity'
import { Horario } from './horario.entity'
import { SolicitudesSalida } from '../dto/asistencia.dto'
import { ObservacionAsistencia } from '../dto/data.dto'

dotenv.config()
export const AsistenciaEstado = {
  ACTIVE: Status.ACTIVE,
  INACTIVE: Status.INACTIVE,
}
export type MinutosAtraso = {
  cantidadMinutosAtrasoPrimerPeriodo?: number
  cantidadMinutosAtrasoSegundoPeriodo?: number
}
@Check(UtilService.buildStatusCheck(AsistenciaEstado))
@Entity({
  name: 'asistencias',
  schema: process.env.DB_SCHEMA_ASISTENCIAS,
})
@Unique(['idUsuario', 'fecha'])
export class Asistencia extends AuditoriaEntity {
  @PrimaryGeneratedColumn({ type: 'bigint', name: 'id' })
  id: string

  @Column({ type: 'date' })
  fecha: string

  @Column({
    name: 'entrada_primer_periodo',
    length: 255,
    type: 'varchar',
    nullable: true,
  })
  entradaPrimerPeriodo: string | null

  @Column({
    name: 'salida_primer_periodo',
    length: 255,
    type: 'varchar',
    nullable: true,
  })
  salidaPrimerPeriodo: string | null

  @Column({
    name: 'entrada_segundo_periodo',
    length: 255,
    type: 'varchar',
    nullable: true,
  })
  entradaSegundoPeriodo: string | null

  @Column({
    name: 'salida_segundo_periodo',
    length: 255,
    type: 'varchar',
    nullable: true,
  })
  salidaSegundoPeriodo: string | null

  @Column({
    name: 'observacion_entrada_primer_periodo',
    length: 255,
    type: 'varchar',
    nullable: true,
  })
  observacionEntradaPrimerPeriodo: string | null

  @Column({
    name: 'observacion_salida_primer_periodo',
    length: 255,
    type: 'varchar',
    nullable: true,
  })
  observacionSalidaPrimerPeriodo: string | null

  @Column({
    name: 'observacion_entrada_segundo_periodo',
    length: 255,
    type: 'varchar',
    nullable: true,
  })
  observacionEntradaSegundoPeriodo: string | null

  @Column({
    name: 'observacion_salida_segundo_periodo',
    length: 255,
    type: 'varchar',
    nullable: true,
  })
  observacionSalidaSegundoPeriodo: string | null

  @Column({
    name: 'array_observacion_entrada_primer_periodo',
    type: 'jsonb',
    nullable: true,
    default: [],
  })
  arrayObservacionEntradaPrimerPeriodo: ObservacionAsistencia[]

  @Column({
    name: 'array_observacion_salida_primer_periodo',
    type: 'jsonb',
    nullable: true,
    default: [],
  })
  arrayObservacionSalidaPrimerPeriodo: ObservacionAsistencia[]

  @Column({
    name: 'array_observacion_entrada_segundo_periodo',
    type: 'jsonb',
    nullable: true,
    default: [],
  })
  arrayObservacionEntradaSegundoPeriodo: ObservacionAsistencia[]

  @Column({
    name: 'array_observacion_salida_segundo_periodo',
    type: 'jsonb',
    nullable: true,
    default: [],
  })
  arrayObservacionSalidaSegundoPeriodo: ObservacionAsistencia[]

  @Column({
    name: 'solicitudes_salida',
    type: 'jsonb',
    default: [],
  })
  solicitudesSalida: SolicitudesSalida[]

  @Column({
    name: 'minutos_de_atraso_primer_periodo',
    type: 'int',
    nullable: true,
  })
  minutosDeAtrasoPrimerPeriodo: number

  @Column({
    name: 'minutos_de_atraso_segundo_periodo',
    type: 'int',
    nullable: true,
  })
  minutosDeAtrasoSegundoPeriodo: number

  @Column({
    name: 'minutos_de_salida_temprana_primer_periodo',
    type: 'int',
    nullable: true,
  })
  minutosSalidaTempranaPrimerPeriodo: number

  @Column({
    name: 'minutos_de_salida_temprana_segundo_periodo',
    type: 'int',
    nullable: true,
  })
  minutosSalidaTempranaSegundoPeriodo: number

  @Column({
    name: 'merece_refrigerio',
    type: 'bool',
    nullable: false,
    default: false,
  })
  mereceRefrigerio: boolean

  @Column({ length: 255, type: 'varchar', nullable: true })
  dia: string

  @Column({ name: 'id_fecha_corte', type: 'bigint', nullable: false })
  idFechaCorte: string

  constructor(data?: Partial<Asistencia>) {
    super(data)
  }

  @ManyToOne(() => FechaCorte, (fechaCorte) => fechaCorte.asistencias)
  @JoinColumn({
    name: 'id_fecha_corte',
    referencedColumnName: 'id',
  })
  fechaCorte: FechaCorte

  @OneToMany(() => Registro, (registro) => registro.asistencia)
  registro: Registro[]

  @Column({
    name: 'id_usuario',
    type: 'bigint',
    nullable: true,
  })
  idUsuario: number

  @ManyToOne(() => Usuario, (usuario) => usuario.asistencia)
  @JoinColumn({
    name: 'id_usuario',
    referencedColumnName: 'id',
  })
  usuario: Usuario

  @Column({
    name: 'id_horario',
    type: 'bigint',
    nullable: true,
  })
  idHorario: string

  @ManyToOne(() => Horario, (horario) => horario.id)
  @JoinColumn({ name: 'id_horario', referencedColumnName: 'id' })
  horario: Horario

  @BeforeInsert()
  insertarEstado() {
    this.estado = this.estado || AsistenciaEstado.ACTIVE
  }
}
