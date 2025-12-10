import { AuditoriaEntity } from '../../../common/entity/auditoria.entity'
import dotenv from 'dotenv'
import {
  BeforeInsert,
  Check,
  Column,
  Entity,
  PrimaryGeneratedColumn,
} from 'typeorm'
import { EstadosSincronizacion } from '../../../common/constants'
import { UtilService } from '../../../common/lib/util.service'

dotenv.config()

export const SincronizacionEstado = { ...EstadosSincronizacion }

@Check(UtilService.buildStatusCheck(SincronizacionEstado))
@Entity({
  name: 'sincronizaciones',
  schema: process.env.DB_SCHEMA_ASISTENCIAS,
})
export class Sincronizacion extends AuditoriaEntity {
  @PrimaryGeneratedColumn({ type: 'bigint', name: 'id' })
  id: string

  @Column({
    name: 'tipo',
    type: 'varchar',
  })
  tipo: string

  @BeforeInsert()
  insertarEstado() {
    this.estado = this.estado || SincronizacionEstado.EJECUCION
  }

  constructor(data?: Partial<Sincronizacion>) {
    super(data)
  }
}
