import { Status } from '../../../common/constants'
import { AuditoriaEntity } from '../../../common/entity/auditoria.entity'
import { UtilService } from '../../../common/lib/util.service'
import {
  BeforeInsert,
  Check,
  Column,
  Entity,
  OneToMany,
  PrimaryColumn,
} from 'typeorm'
import { Provincia } from './provincia.entity'
import { Feriados } from '../../../application/control-asistencia/entity/feriados.entity'
import { Usuario } from '../../../core/usuario/entity/usuario.entity'

export const DepartamentoEstado = {
  ACTIVE: Status.ACTIVE,
}

@Check(UtilService.buildStatusCheck(DepartamentoEstado))
@Entity({ name: 'departamentos', schema: process.env.DB_SCHEMA_PARAMETRICAS })
export class Departamento extends AuditoriaEntity {
  @PrimaryColumn({ type: 'bigint', name: 'id' })
  id: number

  @Column({ length: 50, type: 'varchar', unique: true })
  nombre: string

  @OneToMany(() => Provincia, (provincia) => provincia.departamento)
  provincia: Provincia[]

  @OneToMany(() => Feriados, (feriado) => feriado.departamento)
  feriado: Feriados[]

  @OneToMany(() => Usuario, (usuarios) => usuarios.departamento)
  usuarios: Usuario[]

  constructor(data?: Partial<Departamento>) {
    super(data)
  }

  @BeforeInsert()
  insertarEstado() {
    this.estado = this.estado || DepartamentoEstado.ACTIVE
  }
}
