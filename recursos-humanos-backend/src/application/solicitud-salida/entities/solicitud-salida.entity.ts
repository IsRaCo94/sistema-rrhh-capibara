import { ApiProperty } from '@nestjs/swagger'
import { AuditoriaEntity } from '../../../common/entity/auditoria.entity'
import dotenv from 'dotenv'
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
import {
  EstadoSolicitudSalida,
  TipoAccionSolicitudSalida,
  TurnoPeriodoEnum,
} from '../../../common/constants'
import { UtilService } from '../../../common/lib/util.service'
import { Documento } from './documento.entity'
import { DetalleSolicitudSalida } from './detalle-solicitud-salida.entity'
import { Permiso } from './permiso.entity'
import { Flujo } from '../../aprobacion/entity/flujo.entity'
import { UsuarioSolicitudSalida } from './usuario-solicitud-salida.entity'
import { Justificacion } from './justificacion.entity'
import { horasDinamicas } from '../dto/horasDinamicas.dto'
import { DetalleCompensacion } from './detalle-compensacion.entity'

dotenv.config()

export const SolicitudSalidaEstado = { ...EstadoSolicitudSalida }
export const SolicitudSalidaTipoAccion = { ...TipoAccionSolicitudSalida }

@Check(UtilService.buildStatusCheck(SolicitudSalidaEstado))
@Entity({
  name: 'solicitudes_salidas',
  schema: process.env.DB_SCHEMA_SOLICITUDES_SALIDAS,
})
export class SolicitudSalida extends AuditoriaEntity {
  @PrimaryGeneratedColumn({ type: 'bigint', name: 'id' })
  id: string

  @ApiProperty({ description: 'Motivo de la solicitud de salida' })
  @Column({
    name: 'motivo',
    type: 'text',
    nullable: true,
  })
  motivo: string

  @ApiProperty({ description: 'Lugar de la solicitud de salida' })
  @Column({
    name: 'lugar',
    length: 255,
    type: 'varchar',
    nullable: true,
  })
  lugar: string

  @ApiProperty({ description: 'Fecha de inicio de la solicitud de salida' })
  @Column({
    name: 'fecha_inicio',
    type: 'date',
  })
  fechaInicio: Date

  @ApiProperty({ description: 'Fecha de fin de la solicitud de salida' })
  @Column({
    name: 'fecha_fin',
    type: 'date',
  })
  fechaFin: Date

  @ApiProperty({
    description: 'Tiempo en horas de la solicitud de salida que se solicitará',
  })
  @Column({
    name: 'horas_solicitadas',
    type: 'real',
    nullable: true,
  })
  horasSolicitadas: number

  @ApiProperty({ description: 'Observacion de la solicitud de salida' })
  @Column({
    type: 'jsonb',
    nullable: true,
  })
  metadata: { [key: string]: any }

  @ApiProperty({ description: 'Hora de inicio de la solicitud de salida' })
  @Column({
    name: 'hora_inicio',
    length: 5,
    type: 'varchar',
    nullable: true,
  })
  horaInicio: string

  @ApiProperty({ description: 'Hora fin de la solicitud de salida' })
  @Column({
    name: 'hora_fin',
    length: 5,
    type: 'varchar',
    nullable: true,
  })
  horaFin: string

  @ApiProperty({
    description: 'Se realiza la solicitud de salida por el día completo',
  })
  @Column({
    name: 'dia_completo',
    type: 'bool',
    default: 'false',
  })
  diaCompleto: boolean

  @ApiProperty({ description: 'Si en la solicitud ay dias con diferente hora' })
  @Column({
    name: 'horas_dinamicas',
    type: 'bool',
    default: 'false',
  })
  horasDinamicas?: boolean

  @Column({
    name: 'array_horas_dinamicas',
    type: 'jsonb',
    nullable: true,
    default: [],
  })
  arrayHorasDinamicas?: horasDinamicas[]

  @Column({
    name: 'turno_periodo',
    type: 'enum',
    enum: TurnoPeriodoEnum,
    enumName: 'turno_periodo_enum',
    nullable: true,
  })
  turnoPeriodo?: TurnoPeriodoEnum

  @ApiProperty({ description: 'Hora fin de la solicitud de salida' })
  @Column({
    name: 'hora_marcado_omision',
    length: 5,
    type: 'varchar',
    nullable: true,
  })
  horaMarcadoOmision: string

  @ApiProperty({ description: 'Observación de la solicitud de salida' })
  @Column({
    name: 'observacion',
    type: 'text',
    nullable: true,
  })
  observacion: string

  @ApiProperty({
    description:
      'Descripción de la solicitud de salida especificamente para omisiones',
  })
  @Column({
    name: 'descripcion',
    type: 'text',
    nullable: true,
  })
  descripcion: string

  @ApiProperty({
    description:
      'Periodo de la solicitud de salida especificamente para omisiones',
  })
  @Column({
    name: 'periodo_omision',
    type: 'varchar',
    length: 100,
    nullable: true,
  })
  periodoOmision: string

  @ApiProperty({
    description:
      'Bandera para identificar si la solicitd de salida es justificada especificamente para omisiones',
  })
  @Column({
    name: 'es_justificada',
    type: 'boolean',
    nullable: true,
  })
  esJustificada: boolean

  @ApiProperty({ description: 'Cite de aprobación de la solicitud salida' })
  @Column({
    name: 'cite',
    length: 80,
    type: 'varchar',
    nullable: true,
  })
  cite: string

  @ApiProperty({ description: 'Fecha de aprobación de la solicitud de salida' })
  @Column({
    name: 'fecha_aprobacion',
    type: 'timestamp without time zone',
    nullable: true,
  })
  fechaAprobacion: Date

  @ApiProperty({
    description:
      'Si la solicitud de salida aplicará para el pago de refrigerio',
  })
  @Column({
    name: 'es_pago_refrigerio',
    type: 'bool',
    default: 'false',
  })
  esPagoRefrigerio: boolean

  @OneToMany(
    () => UsuarioSolicitudSalida,
    (usuarioSolicitudSalida) => usuarioSolicitudSalida.solicitudesSalida
  )
  usuarioSolicitudSalida: UsuarioSolicitudSalida[]

  @ApiProperty({ description: 'Tipo de permiso' })
  @Column({
    name: 'id_permiso',
    type: 'bigint',
  })
  idPermiso: string

  @Column({
    name: 'id_justificacion',
    type: 'bigint',
    nullable: true,
    comment: 'Identificador del parametro de justificacion',
  })
  idJustificacion: string | null

  @Column({
    name: 'justificacion_anulacion',
    type: 'text',
    nullable: true,
    comment:
      'Justificación de la anulacion de una solicictud de salida ya aprobada.',
  })
  justificacionAnulacion: string

  @Check(UtilService.buildCheck('tipo_accion', SolicitudSalidaTipoAccion))
  @Column({
    name: 'tipo_accion',
    length: 30,
    type: 'varchar',
    nullable: true,
  })
  tipoAccion: string | null

  @Column({
    name: 'id_solicitud_referencia',
    type: 'bigint',
    nullable: true,
    comment: 'Identificador de la solicitud de salida de referencia.',
  })
  idSolicitudReferencia: string | null

  @ManyToOne(
    () => Justificacion,
    (justificacion) => justificacion.solicitudSalida,
    {
      nullable: true,
    }
  )
  @JoinColumn({
    name: 'id_justificacion',
    referencedColumnName: 'id',
  })
  justificacion: Justificacion

  @ManyToOne(() => Permiso, (permiso) => permiso.permisos, {
    nullable: false,
  })
  @JoinColumn({
    name: 'id_permiso',
    referencedColumnName: 'id',
  })
  permiso: Permiso

  @OneToMany(() => Documento, (documento) => documento.solicitudSalida, {
    onDelete: 'CASCADE',
  })
  documentos: Documento[]

  @OneToMany(
    () => DetalleSolicitudSalida,
    (detalleSolicitudSalida) => detalleSolicitudSalida.solicitudSalida
  )
  detallesSolicitudSalida: DetalleSolicitudSalida[]

  @OneToMany(
    () => DetalleCompensacion,
    (detalleCompensacion) => detalleCompensacion.solicitudSalida
  )
  detallesCompensacion: DetalleCompensacion[]

  @OneToMany(() => Flujo, (flujo) => flujo.solicitudSalida)
  flujo: Flujo[]

  @ManyToOne(
    () => SolicitudSalida,
    (solicitudSalida) => solicitudSalida.solicitudReferencia,
    { nullable: true }
  )
  @JoinColumn({ name: 'id_solicitud_referencia' })
  parent: SolicitudSalida

  @OneToMany(() => SolicitudSalida, (solicitudSalida) => solicitudSalida.parent)
  solicitudReferencia: SolicitudSalida[]

  @BeforeInsert()
  insertarEstado() {
    this.estado = this.estado || SolicitudSalidaEstado.REGISTRADO
  }

  constructor(data?: Partial<SolicitudSalida>) {
    super(data)
  }
}
