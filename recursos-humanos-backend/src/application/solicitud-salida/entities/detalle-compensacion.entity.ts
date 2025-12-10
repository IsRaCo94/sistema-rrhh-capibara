import { ApiProperty } from '@nestjs/swagger'
import dotenv from 'dotenv'
import {
  BeforeInsert,
  Check,
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm'
import { Status } from '../../../common/constants'
import { AuditoriaEntity } from '../../../common/entity/auditoria.entity'
import { UtilService } from '../../../common/lib/util.service'
import { SolicitudSalida } from './solicitud-salida.entity'

dotenv.config()

export const DetalleCompensacionEstado = {
  ACTIVE: Status.ACTIVE,
  INACTIVE: Status.INACTIVE,
}

@Check(UtilService.buildStatusCheck(DetalleCompensacionEstado))
@Entity({
  name: 'detalles_compensaciones',
  schema: process.env.DB_SCHEMA_SOLICITUDES_SALIDAS,
})
export class DetalleCompensacion extends AuditoriaEntity {
  @PrimaryGeneratedColumn({ type: 'bigint', name: 'id' })
  id: string

  @Column({ name: 'id_solicitud_salida', type: 'bigint', nullable: false })
  idSolicitudSalida: string

  @ApiProperty({ description: 'Fecha de la compensación' })
  @Column({
    name: 'fecha_compensacion',
    type: 'date',
    nullable: false,
  })
  fechaCompensacion: Date

  @ApiProperty({ description: 'Hora inicio de la compensación' })
  @Column({
    name: 'hora_inicio',
    length: 5,
    type: 'varchar',
    nullable: false,
  })
  horaInicio: string

  @ApiProperty({
    description: 'Hora de marcado biométrico de inicio de la compensación',
  })
  @Column({
    name: 'hora_inicio_marcado',
    length: 100,
    type: 'varchar',
    nullable: true,
  })
  horaInicioMarcado: string

  @ApiProperty({ description: 'Hora fin de la compensacion' })
  @Column({
    name: 'hora_fin',
    length: 5,
    type: 'varchar',
    nullable: false,
  })
  horaFin: string

  @ApiProperty({
    description: 'Hora de marcado biométrico de fin de la compensación',
  })
  @Column({
    name: 'hora_fin_marcado',
    length: 100,
    type: 'varchar',
    nullable: true,
  })
  horaFinMarcado: string

  @ApiProperty({ description: 'Horas a compensar' })
  @Column({
    name: 'horas_a_compensar',
    type: 'real',
    nullable: true,
    comment: 'Horas a compensar',
  })
  horasACompensar: number

  @ApiProperty({ description: 'Horas compensadas' })
  @Column({
    name: 'horas_compensadas',
    type: 'real',
    nullable: true,
    comment: 'Horas compensadas',
  })
  horasCompensadas: number

  @ApiProperty({ description: 'Minutos de Atraso en Entrada de compensación' })
  @Column({
    name: 'minutos_de_atraso',
    type: 'int',
    nullable: true,
  })
  minutosDeAtraso: number

  @ApiProperty({ description: 'Marcacion Inicio Compensación' })
  @Column({
    name: 'marcacion_inicio',
    type: 'varchar',
    nullable: true,
    length: 255,
  })
  marcacionInicio: string | null

  @ApiProperty({ description: 'Marcación Fin Compensación' })
  @Column({
    name: 'marcacion_fin',
    type: 'varchar',
    nullable: true,
    length: 255,
  })
  marcacionFin: string | null

  @ManyToOne(
    () => SolicitudSalida,
    (solicitudSalida) => solicitudSalida.detallesCompensacion,
    {
      onDelete: 'CASCADE',
    }
  )
  @JoinColumn({ name: 'id_solicitud_salida', referencedColumnName: 'id' })
  solicitudSalida: SolicitudSalida

  @BeforeInsert()
  insertarEstado() {
    this.estado = this.estado || DetalleCompensacionEstado.ACTIVE
  }

  constructor(data?: Partial<DetalleCompensacion>) {
    super(data)
  }
}
