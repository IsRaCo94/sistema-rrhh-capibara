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
import { Status, TurnoPeriodoEnum } from '../../../common/constants'
import { AuditoriaEntity } from '../../../common/entity/auditoria.entity'
import { UtilService } from '../../../common/lib/util.service'
import { SolicitudSalida } from './solicitud-salida.entity'
import { Parametro } from '../../parametro/parametro.entity'

dotenv.config()

export const DetalleSolicitudSalidaEstado = {
  ACTIVE: Status.ACTIVE,
  INACTIVE: Status.INACTIVE,
}

@Check(UtilService.buildStatusCheck(DetalleSolicitudSalidaEstado))
@Entity({
  name: 'detalles_solicitud_salida',
  schema: process.env.DB_SCHEMA_SOLICITUDES_SALIDAS,
})
export class DetalleSolicitudSalida extends AuditoriaEntity {
  @PrimaryGeneratedColumn({ type: 'bigint', name: 'id' })
  id: string

  @Column({ name: 'id_solicitud_salida', type: 'bigint', nullable: true })
  idSolicitudSalida: string | null

  @Column({ name: 'id_comision_oficial', type: 'bigint', nullable: true })
  idComisionOficial: string | null

  @ApiProperty({ description: 'Fecha de inicio del permiso' })
  @Column({
    name: 'fecha_solicitud_salida',
    type: 'date',
  })
  fechaSolicitudSalida: Date

  @ApiProperty({ description: 'Hora de inicio de la solicitud de permiso' })
  @Column({
    name: 'hora_inicio',
    length: 5,
    type: 'varchar',
    nullable: true,
  })
  horaInicio: string

  @ApiProperty({
    description: 'Hora de marcado biométrico de inicio del permiso',
  })
  @Column({
    name: 'hora_inicio_marcado',
    length: 100,
    type: 'varchar',
    nullable: true,
  })
  horaInicioMarcado: string

  @ApiProperty({ description: 'Hora de fin de la solicitud de permiso' })
  @Column({
    name: 'hora_fin',
    length: 5,
    type: 'varchar',
    nullable: true,
  })
  horaFin: string

  @ApiProperty({ description: 'Hora de marcado biométrico de fin del permiso' })
  @Column({
    name: 'hora_fin_marcado',
    length: 100,
    type: 'varchar',
    nullable: true,
  })
  horaFinMarcado: string

  @ApiProperty({ description: 'Hora de fin de la solicitud de permiso' })
  @Column({
    name: 'horas_de_permiso',
    type: 'real',
    nullable: true,
  })
  horasDeSolicitudSalida: string

  @ApiProperty({ description: 'Minutos de Atraso en Entrada de Permiso' })
  @Column({
    name: 'minutos_de_atraso',
    type: 'int',
    nullable: true,
  })
  minutosDeAtraso: number

  @ApiProperty({ description: 'Marcacion Inicio Permiso' })
  @Column({
    name: 'marcacion_inicio',
    type: 'varchar',
    nullable: true,
    length: 10,
  })
  marcacionInicio: string

  @ApiProperty({ description: 'Marcacion Fin Permiso' })
  @Column({
    name: 'marcacion_fin',
    type: 'varchar',
    nullable: true,
    length: 10,
  })
  marcacionFin: string

  @Column({
    name: 'turno_periodo',
    type: 'enum',
    enum: TurnoPeriodoEnum,
    enumName: 'turno_periodo_enum',
    nullable: true,
  })
  turnoPeriodo?: TurnoPeriodoEnum

  @ManyToOne(
    () => SolicitudSalida,
    (solicitudSalida) => solicitudSalida.detallesSolicitudSalida,
    {
      nullable: false,
      onDelete: 'CASCADE',
    }
  )
  @JoinColumn({
    name: 'id_solicitud_salida',
    referencedColumnName: 'id',
  })
  solicitudSalida: SolicitudSalida
  @ManyToOne(
    () => Parametro,
    (parametro) => parametro.marcacionPermisoParametroInicio
  )
  @JoinColumn({ name: 'marcacion_inicio', referencedColumnName: 'codigo' })
  parametroInicioMarcacion: Parametro

  @ManyToOne(
    () => Parametro,
    (parametro) => parametro.marcacionPermisoParametroFin
  )
  @JoinColumn({ name: 'marcacion_fin', referencedColumnName: 'codigo' })
  parametroFinMarcacion: Parametro

  @BeforeInsert()
  insertarEstado() {
    this.estado = this.estado || DetalleSolicitudSalidaEstado.ACTIVE
  }

  constructor(data?: Partial<DetalleSolicitudSalida>) {
    super(data)
  }
}
