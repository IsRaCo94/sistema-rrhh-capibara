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
import { PermisoJustificacion } from './permiso-justificacion.entity'
import { SolicitudSalida } from './solicitud-salida.entity'

dotenv.config()

export const TipoJustificacionEstado = {
  ACTIVE: Status.ACTIVE,
  INACTIVE: Status.INACTIVE,
}

@Check(UtilService.buildStatusCheck(TipoJustificacionEstado))
@Entity({
  name: 'justificaciones',
  schema: process.env.DB_SCHEMA_SOLICITUDES_SALIDAS,
})
export class Justificacion extends AuditoriaEntity {
  @PrimaryGeneratedColumn({ type: 'bigint', name: 'id' })
  id: string

  @ApiProperty({ description: 'Nombre de la justificacion' })
  @Column({
    name: 'nombre',
    type: 'varchar',
  })
  nombre: string

  @ApiProperty({ description: 'Descripcion de la justificación' })
  @Column({
    name: 'descripcion',
    type: 'varchar',
  })
  descripcion: string

  @ApiProperty({ description: 'sigla para refrigerio' })
  @Column({
    name: 'sigla',
    type: 'varchar',
  })
  sigla: string

  @ApiProperty({
    description: 'Define si la justificación es descontable del refrigerio',
  })
  @Column({
    name: 'es_descontable_refrigerio',
    type: 'boolean',
    default: false,
  })
  esDescontableRefrigerio: boolean

  @ApiProperty({
    description: 'Es editable esta justificacion',
  })
  @Column({
    name: 'es_editable',
    type: 'boolean',
    default: false,
  })
  esEditable: boolean

  @OneToMany(
    () => PermisoJustificacion,
    (permisoJustificacion) => permisoJustificacion.justificacion
  )
  permisoJustificacion: PermisoJustificacion[]

  @OneToMany(
    () => SolicitudSalida,
    (solicitudSalida) => solicitudSalida.justificacion
  )
  solicitudSalida: SolicitudSalida[]

  constructor(data?: Partial<Justificacion>) {
    super(data)
  }

  @ApiProperty({ description: 'Estado del tipo de justificación' })
  @BeforeInsert()
  insertarEstado() {
    this.estado = this.estado || TipoJustificacionEstado.ACTIVE
  }
}
