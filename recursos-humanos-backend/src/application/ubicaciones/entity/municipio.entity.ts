import { Status } from '../../../common/constants'
import { AuditoriaEntity } from '../../../common/entity/auditoria.entity'
import { UtilService } from '../../../common/lib/util.service'
import {
  BeforeInsert,
  Check,
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryColumn,
} from 'typeorm'
import { Provincia } from './provincia.entity'

export const MunicipioEstado = {
  ACTIVE: Status.ACTIVE,
}

@Check(UtilService.buildStatusCheck(MunicipioEstado))
@Entity({ name: 'municipios', schema: process.env.DB_SCHEMA_PARAMETRICAS })
export class Municipio extends AuditoriaEntity {
  @PrimaryColumn({ type: 'bigint', name: 'id' })
  id: number

  @Column({ length: 255, type: 'varchar' })
  nombre: string

  @Column({ length: 255, type: 'varchar', nullable: true })
  latitud: string | null

  @Column({ length: 255, type: 'varchar', nullable: true })
  longitud: string | null

  @Column({ name: 'id_provincia', type: 'bigint' })
  idProvincia: number

  @ManyToOne(() => Provincia, (provincia) => provincia.municipio)
  @JoinColumn({ name: 'id_provincia', referencedColumnName: 'id' })
  provincia: Provincia

  constructor(data?: Partial<Municipio>) {
    super(data)
  }

  @BeforeInsert()
  insertarDatos() {
    this.estado = this.estado || MunicipioEstado.ACTIVE
  }
}
