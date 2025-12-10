import { UtilService } from '../../../common/lib/util.service'
import {
  BeforeInsert,
  Check,
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm'
import dotenv from 'dotenv'
import { AuditoriaEntity } from '../../../common/entity/auditoria.entity'
import { Status } from '../../../common/constants'
import { Asistencia } from '../entity/asistencia.entity'
import { Marcacion } from '../entity/marcacion.entity'

dotenv.config()

export const RegistroEstado = {
  ACTIVE: Status.ACTIVE,
  INACTIVE: Status.INACTIVE,
}

@Check(UtilService.buildStatusCheck(RegistroEstado))
@Entity({ name: 'registros', schema: process.env.DB_SCHEMA_ASISTENCIAS })
export class Registro extends AuditoriaEntity {
  @PrimaryGeneratedColumn({ type: 'bigint', name: 'id' })
  id: string

  @Column({ type: 'bigint', name: 'id_marcacion' })
  idMarcacion: string

  @Column({ type: 'bigint', name: 'id_asistencia' })
  idAsistencia: string

  @ManyToOne(() => Asistencia, (asistencia) => asistencia.registro)
  @JoinColumn({
    name: 'id_asistencia',
    referencedColumnName: 'id',
  })
  asistencia: Asistencia

  @ManyToOne(() => Marcacion, (marcacion) => marcacion.registro)
  @JoinColumn({
    name: 'id_marcacion',
    referencedColumnName: 'id',
  })
  marcacion: Marcacion

  constructor(data?: Partial<Registro>) {
    super(data)
  }

  @BeforeInsert()
  insertarEstado() {
    this.estado = this.estado || RegistroEstado.ACTIVE
  }
}
