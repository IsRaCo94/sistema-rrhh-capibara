import { ApiProperty } from '@nestjs/swagger'
import { AuditoriaEntity } from '../../../common/entity/auditoria.entity'
import dotenv from 'dotenv'
import {
  BeforeInsert,
  Check,
  Column,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm'
import { Status } from '../../../common/constants'
import { UtilService } from '../../../common/lib/util.service'
import { SolicitudSalida } from './solicitud-salida.entity'
import { PropiedadCampo } from '../dto/permisos-horas.dto'
import { PermisoJustificacion } from './permiso-justificacion.entity'
import { Saldos } from './saldo.entity'

dotenv.config()

export const TipoPermisoEstado = {
  ACTIVE: Status.ACTIVE,
  INACTIVE: Status.INACTIVE,
}

@Check(UtilService.buildStatusCheck(TipoPermisoEstado))
@Entity({
  name: 'permisos',
  schema: process.env.DB_SCHEMA_SOLICITUDES_SALIDAS,
})
export class Permiso extends AuditoriaEntity {
  @PrimaryGeneratedColumn({ type: 'bigint', name: 'id' })
  id: string

  @Column({
    type: 'int',
    nullable: true,
    comment: 'Cantidad de solicitudes que pueden solicitarse',
  })
  cantidad: number | null

  @Column({
    name: 'con_goce_haberes',
    type: 'bool',
    default: false,
    comment: 'Identifica si el permiso tiene goce de haberes o no',
  })
  conGoceHaberes: boolean

  @ApiProperty({ description: 'Sigla de tipo solicitud' })
  @Column({
    name: 'sigla',
    length: 30,
    type: 'varchar',
  })
  sigla: string

  @ApiProperty({ description: 'Nombre del tipo de permiso' })
  @Column({
    name: 'nombre',
    length: 255,
    type: 'varchar',
  })
  nombre: string

  @ApiProperty({ description: 'Tiempo total del permiso en horas' })
  @Column({
    name: 'tiempo_total',
    default: 0,
    type: 'integer',
  })
  tiempoTotal: number

  @ApiProperty({ description: 'Limite de tiempo del tipo de permiso' })
  @Column({
    name: 'limite_tiempo',
    type: 'boolean',
    default: false,
  })
  limiteTiempo: boolean

  @ApiProperty({ description: 'Tiempo minimo segun el limite de tiempo' })
  @Column({
    name: 'tiempo_minimo',
    default: 0,
    type: 'decimal',
  })
  tiempoMinimo: number

  @ApiProperty({ description: 'Tiempo minimo segun el limite de tiempo' })
  @Column({
    name: 'tiempo_maximo',
    default: 0,
    type: 'decimal',
  })
  tiempoMaximo: number

  @ApiProperty({
    description: 'Aplicabilidad del tipo solicitud según el limite de tiempo.',
  })
  @Column({
    name: 'aplicabilidad',
    type: 'varchar',
  })
  aplicabilidad: string

  @ApiProperty({ description: 'Grupo al cual pertenece la solicitud.' })
  @Column({
    name: 'grupo',
    type: 'varchar',
  })
  grupo: string

  @ApiProperty({ description: 'Unidad de medida del tipo de solicitud.' })
  @Column({
    name: 'unidad_medida',
    type: 'varchar',
  })
  unidadMedida: string

  @ApiProperty({ description: 'Tiempo de regularizacion de la solicitud.' })
  @Column({
    name: 'tiempo_regularizacion',
    default: 0,
    type: 'decimal',
  })
  tiempoRegularizacion: number

  @ApiProperty({
    description:
      'Unidad de medida del tiempo de regularizacion de tipo de solicitud.',
  })
  @Column({
    name: 'unidad_medida_tiempo_regularizacion',
    type: 'varchar',
    length: 50,
  })
  unidadMedidaTiempoRegularizacion: string

  @ApiProperty({
    description: 'Periodo al que pertenece el tipo de solicitud.',
  })
  @Column({
    name: 'periodo',
    type: 'varchar',
  })
  periodo: string

  @ApiProperty({ description: 'La solicitud es compensable.' })
  @Column({
    name: 'compensable',
    type: 'boolean',
    default: false,
  })
  compensable: boolean

  @ApiProperty({ description: 'Porcentaje de compensacion de la solicitud.' })
  @Column({
    name: 'porcentaje_compensable',
    default: 0,
    type: 'integer',
  })
  porcentajeCompensable: number

  @ApiProperty({ description: 'La solicitud tiene campo motivo.' })
  @Column({
    name: 'motivo',
    type: 'boolean',
    default: false,
  })
  motivo: boolean

  @ApiProperty({ description: 'La solicitud tiene campo lugar.' })
  @Column({
    name: 'lugar',
    type: 'boolean',
    default: false,
  })
  lugar: boolean

  @ApiProperty({ description: 'La solicitud tiene campo adjunto.' })
  @Column({
    name: 'adjunto',
    type: 'boolean',
    default: false,
  })
  adjunto: boolean

  @ApiProperty({
    description: 'Tipo de solicitud puede estar unido a vacación.',
  })
  @Column({
    name: 'unido_vacacion',
    type: 'boolean',
    default: false,
  })
  unidoVacacion: boolean

  @ApiProperty({
    description: 'Tipo de solicitud puede estar unido a feriado.',
  })
  @Column({
    name: 'unido_feriado',
    type: 'boolean',
    default: false,
  })
  unidoFeriado: boolean

  @ApiProperty({
    description: 'Tipo de solicitud puede contener observación.',
  })
  @Column({
    name: 'observacion',
    type: 'boolean',
    default: false,
  })
  observacion: boolean

  @ApiProperty({ description: 'Tipo de solicitud puede ser modificable.' })
  @Column({ name: 'es_modificable', type: 'boolean', default: true })
  esModificable: boolean

  @ApiProperty({ description: 'Tipo de solicitud es tipo omisión.' })
  @Column({
    name: 'es_omision',
    type: 'boolean',
    default: false,
  })
  esOmision: boolean

  @ApiProperty({ description: 'Tipo de solicitud es tipo respaldo salida.' })
  @Column({
    name: 'es_respaldo_salida',
    type: 'boolean',
    default: false,
  })
  esRespaldoSalida: boolean

  @ApiProperty({ description: 'Tipo de solicitud es tipo omisión.' })
  @Column({
    name: 'propiedades_campos',
    type: 'jsonb',
    default: [],
  })
  propiedadesCampos: PropiedadCampo[]

  @ApiProperty({
    description: 'Si los campos de sigla y nombres se puede editar',
  })
  @Column({
    name: 'es_editable',
    type: 'boolean',
    default: true,
  })
  esEditable: boolean

  @ApiProperty({
    description: 'Campo para verificar si se toma la fecha de corte',
  })
  @Column({
    name: 'esta_dentro_fecha_corte',
    type: 'boolean',
    default: true,
  })
  estaDentrofechaCorte: boolean

  @ApiProperty({
    description: 'Si los saldos de los permisos se pueden editar y visualizar',
  })
  @Column({
    name: 'es_vista_saldo',
    type: 'boolean',
    default: false,
  })
  esVistaSaldo: boolean

  @ApiProperty({ description: 'Relacion con solicitudes de salida' })
  @OneToMany(
    () => SolicitudSalida,
    (SolicitudSalida) => SolicitudSalida.idPermiso
  )
  permisos: SolicitudSalida[]

  @OneToMany(
    () => PermisoJustificacion,
    (PermisoJustificacion) => PermisoJustificacion.permiso
  )
  permisoJustificacion: PermisoJustificacion[]

  @ApiProperty({ description: 'Saldos Depentiendo el permiso' })
  @OneToMany(() => Saldos, (saldos) => saldos.permiso)
  saldos: Saldos[]

  constructor(data?: Partial<Permiso>) {
    super(data)
  }

  @ApiProperty({ description: 'Estado del tipo de permiso' })
  @BeforeInsert()
  insertarEstado() {
    this.estado = this.estado || TipoPermisoEstado.ACTIVE
  }
}
