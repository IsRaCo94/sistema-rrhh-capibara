import { Horario } from '../../../application/control-asistencia/entity/horario.entity'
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

dotenv.config()
export const PeriodosEstado = {
  ACTIVE: Status.ACTIVE,
  INACTIVE: Status.INACTIVE,
}

@Check(UtilService.buildStatusCheck(PeriodosEstado))
@Entity({ name: 'periodos', schema: process.env.DB_SCHEMA_ASISTENCIAS })
export class Periodo extends AuditoriaEntity {
  @PrimaryGeneratedColumn({ type: 'bigint', name: 'id' })
  id: string

  @Column({ name: 'hora_entrada', length: 50, type: 'varchar' })
  horaEntrada: string

  @Column({ name: 'entrada_maxima', length: 255, type: 'varchar' })
  entradaMaxima: string

  @Column({ name: 'entrada_minima', length: 255, type: 'varchar' })
  entradaMinima: string

  @Column({ name: 'hora_salida', length: 255, type: 'varchar' })
  horaSalida: string

  @Column({ name: 'salida_maxima', length: 255, type: 'varchar' })
  salidaMaxima: string

  @Column({ name: 'salida_minima', length: 255, type: 'varchar' })
  salidaMinima: string

  @Column({ length: 3, name: 'minutos_tolerancia', type: 'varchar' })
  minutosTolerancia: string

  @Column({ name: 'incluir_minutos_tolerancia', type: 'bool' })
  incluirMinutosTolerancia: boolean

  constructor(data?: Partial<Periodo>) {
    super(data)
  }

  @Column({
    name: 'id_horario',
    type: 'bigint',
    nullable: true,
  })
  idHorario: string

  @ManyToOne(() => Horario, (horario) => horario.periodos)
  @JoinColumn({ name: 'id_horario', referencedColumnName: 'id' })
  horario: Horario

  @BeforeInsert()
  insertarEstado() {
    this.estado = this.estado || PeriodosEstado.ACTIVE
  }
}
