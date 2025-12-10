import { UtilService } from '../../../common/lib/util.service'
import {
  BeforeInsert,
  Check,
  Column,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm'
import { AuditoriaEntity } from '../../../common/entity/auditoria.entity'
import {
  Status,
  TipoCorte,
  TiposAsignacionPuesto,
} from '../../../common/constants'
import { Asistencia } from '../../control-asistencia/entity/asistencia.entity'
import { Documento } from '../../../application/solicitud-salida/entities/documento.entity'

export const FechaCorteEstado = {
  IN_PROGRES: Status.IN_PROGRESS,
  CLOSED: Status.CLOSED,
  PENDING: Status.PENDING,
  FINISHED: Status.FINISHED,
}

@Check(UtilService.buildStatusCheck(FechaCorteEstado))
@Entity({ name: 'fechas_cortes', schema: process.env.DB_SCHEMA_PARAMETRICAS })
export class FechaCorte extends AuditoriaEntity {
  @PrimaryGeneratedColumn({ type: 'bigint', name: 'id' })
  id: string

  @Column({ name: 'fecha_inicial', type: 'date', unique: false })
  fechaInicial: string

  @Column({ name: 'fecha_final', type: 'date', unique: false })
  fechaFinal: string

  @Column({ type: 'int' })
  mes: number

  @Column({ type: 'int4' })
  gestion: number

  @Column({ type: 'enum', enum: TipoCorte, default: TipoCorte.ASISTENCIA })
  tipo: TipoCorte

  @Column({
    type: 'enum',
    enum: TiposAsignacionPuesto,
    default: TiposAsignacionPuesto.ITEM,
    name: 'tipo_asignacion',
  })
  tipoAsignacion: TiposAsignacionPuesto

  constructor(data?: Partial<FechaCorte>) {
    super(data)
  }

  @OneToMany(() => Asistencia, (asistencia) => asistencia.fechaCorte)
  asistencias: Asistencia[]

  @OneToMany(() => Documento, (documento) => documento.fechaCorte)
  documento: Documento[]

  @BeforeInsert()
  insertarEstado() {
    this.estado = this.estado || FechaCorteEstado.PENDING
  }
}
