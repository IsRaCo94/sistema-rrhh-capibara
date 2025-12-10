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
  PrimaryGeneratedColumn,
} from 'typeorm'
import { Status } from '../../../common/constants'
import { UtilService } from '../../../common/lib/util.service'
import { Permiso } from './permiso.entity'
import { Justificacion } from './justificacion.entity'

dotenv.config()

export const TipoPermisoEstado = {
  ACTIVE: Status.ACTIVE,
  INACTIVE: Status.INACTIVE,
}

@Check(UtilService.buildStatusCheck(TipoPermisoEstado))
@Entity({
  name: 'permisos_justificaciones',
  schema: process.env.DB_SCHEMA_SOLICITUDES_SALIDAS,
})
export class PermisoJustificacion extends AuditoriaEntity {
  @PrimaryGeneratedColumn({ type: 'bigint', name: 'id' })
  id: string

  @Column({
    name: 'id_permiso',
    type: 'bigint',
    nullable: false,
    comment: 'Identificador de permiso',
  })
  idPermiso: string

  @Column({
    name: 'id_justificacion',
    type: 'bigint',
    nullable: false,
    comment: 'Identificador de justificacion',
  })
  idJustificacion: string

  @ManyToOne(() => Permiso, (Permiso) => Permiso.permisoJustificacion)
  @JoinColumn({ name: 'id_permiso', referencedColumnName: 'id' })
  permiso: Permiso

  @ManyToOne(
    () => Justificacion,
    (justificacion) => justificacion.permisoJustificacion
  )
  @JoinColumn({ name: 'id_justificacion', referencedColumnName: 'id' })
  justificacion: Justificacion

  constructor(data?: Partial<PermisoJustificacion>) {
    super(data)
  }

  @ApiProperty({ description: 'Estado del tipo de permiso' })
  @BeforeInsert()
  insertarEstado() {
    this.estado = this.estado || TipoPermisoEstado.ACTIVE
  }
}
