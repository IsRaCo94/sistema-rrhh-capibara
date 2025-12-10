import { UtilService } from '../../common/lib/util.service'
import {
  BeforeInsert,
  Check,
  Column,
  Entity,
  PrimaryGeneratedColumn,
} from 'typeorm'
import dotenv from 'dotenv'
import { AuditoriaEntity } from '../../common/entity/auditoria.entity'
import { Status } from '../../common/constants'

dotenv.config()
export const ConfiguracionEstado = {
  ACTIVE: Status.ACTIVE,
  INACTIVE: Status.INACTIVE,
}

@Check(UtilService.buildStatusCheck(ConfiguracionEstado))
@Entity({
  name: 'configuraciones',
  schema: process.env.DB_SCHEMA_ASISTENCIAS,
})
export class ConfiguracionSistema extends AuditoriaEntity {
  @PrimaryGeneratedColumn({ type: 'bigint', name: 'id' })
  id: string

  @Column({ length: 120, type: 'varchar' })
  definicion: string

  @Column({ length: 255, type: 'varchar' })
  descripcion: string

  @Column({ name: 'configuracion_default', length: 255, type: 'varchar' })
  configuracionDefault: string

  constructor(data?: Partial<ConfiguracionSistema>) {
    super(data)
  }

  @BeforeInsert()
  insertarEstado() {
    this.estado = this.estado || ConfiguracionEstado.ACTIVE
  }
}
