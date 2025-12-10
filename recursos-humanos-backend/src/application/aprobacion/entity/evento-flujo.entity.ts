import {
  Check,
  Column,
  Entity,
  ManyToOne,
  JoinColumn,
  BeforeInsert,
  PrimaryGeneratedColumn,
} from 'typeorm'
import { Flujo } from './flujo.entity'
import { UtilService } from '../../../common/lib/util.service'
import { AuditoriaEntity } from '../../../common/entity/auditoria.entity'
import { EstadoSolicitudSalida } from '../../../common/constants'

export const FlujoEstado = { ...EstadoSolicitudSalida }

@Check(UtilService.buildStatusCheck(FlujoEstado))
@Entity({ name: 'eventos_flujos', schema: process.env.DB_SCHEMA_APROBACIONES })
export class EventoFlujo extends AuditoriaEntity {
  @PrimaryGeneratedColumn({ type: 'bigint', name: 'id' })
  id: string

  @Column({
    name: 'id_flujo',
    type: 'bigint',
  })
  idFlujo: string

  @Column({
    name: 'orden_participacion',
    type: 'int',
  })
  ordenParticipacion: number

  @Column({
    name: 'observacion',
    type: 'text',
    nullable: true,
  })
  observacion: string | null

  @ManyToOne(() => Flujo, (flujo) => flujo.eventoFlujo)
  @JoinColumn({
    name: 'id_flujo',
    referencedColumnName: 'id',
  })
  flujo: Flujo

  constructor(data?: Partial<EventoFlujo>) {
    super(data)
  }

  @BeforeInsert()
  insertarEstado() {
    this.estado = this.estado || FlujoEstado.REGISTRADO
  }
}
