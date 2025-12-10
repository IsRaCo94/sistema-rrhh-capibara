import { UtilService } from '../../common/lib/util.service'
import {
  BeforeInsert,
  Check,
  Column,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm'
import dotenv from 'dotenv'
import { Status } from '../../common/constants'
import { AuditoriaEntity } from '../../common/entity/auditoria.entity'
import { DetalleSolicitudSalida } from '../solicitud-salida/entities/detalle-solicitud-salida.entity'

dotenv.config()

export const ParametroEstado = {
  ACTIVE: Status.ACTIVE,
  INACTIVE: Status.INACTIVE,
}

@Check(UtilService.buildStatusCheck(ParametroEstado))
@Entity({ name: 'parametros', schema: process.env.DB_SCHEMA_PARAMETRICAS })
export class Parametro extends AuditoriaEntity {
  @PrimaryGeneratedColumn({ type: 'bigint', name: 'id' })
  id: string

  @Column({ length: 50, type: 'varchar', unique: true })
  codigo: string

  @Column({ length: 255, type: 'varchar' })
  nombre: string

  @Column({ length: 50, type: 'varchar' })
  grupo: string

  @Column({ length: 255, type: 'varchar' })
  descripcion: string

  @Column({ name: 'es_modificable', type: 'boolean', default: true })
  esModificable: boolean

  @OneToMany(
    () => DetalleSolicitudSalida,
    (detallePermiso) => detallePermiso.parametroInicioMarcacion
  )
  marcacionPermisoParametroInicio: DetalleSolicitudSalida[]

  @OneToMany(
    () => DetalleSolicitudSalida,
    (detallePermiso) => detallePermiso.parametroFinMarcacion
  )
  marcacionPermisoParametroFin: DetalleSolicitudSalida[]

  constructor(data?: Partial<Parametro>) {
    super(data)
  }
  @BeforeInsert()
  insertarEstado() {
    this.estado = this.estado || ParametroEstado.ACTIVE
  }
}
