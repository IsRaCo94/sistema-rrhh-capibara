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
  OneToMany,
  PrimaryColumn,
} from 'typeorm'
import { Departamento } from './departamento.entity'
import { Municipio } from './municipio.entity'

export const ProvinciaEstado = {
  ACTIVE: Status.ACTIVE,
}

@Check(UtilService.buildStatusCheck(ProvinciaEstado))
@Entity({ name: 'provincias', schema: process.env.DB_SCHEMA_PARAMETRICAS })
export class Provincia extends AuditoriaEntity {
  @PrimaryColumn({ type: 'bigint', name: 'id' })
  id: number

  @Column({ length: 255, name: 'nombre', type: 'varchar' })
  nombre: string

  @Column({
    name: 'id_departamento',
    type: 'bigint',
  })
  idDepartamento: number

  @ManyToOne(() => Departamento, (departamento) => departamento.provincia)
  @JoinColumn({ name: 'id_departamento', referencedColumnName: 'id' })
  departamento: Departamento

  @OneToMany(() => Municipio, (municipio) => municipio.provincia, {
    cascade: true,
  })
  municipio: Municipio[]

  constructor(data?: Partial<Provincia>) {
    super(data)
  }

  @BeforeInsert()
  insertarEstado() {
    this.estado = this.estado || ProvinciaEstado.ACTIVE
  }
}
