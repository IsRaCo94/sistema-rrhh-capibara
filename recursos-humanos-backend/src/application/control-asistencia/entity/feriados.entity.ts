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
import { AuditoriaEntity } from '../../../common/entity/auditoria.entity'
import { Status } from '../../../common/constants'
import { Departamento } from '../../../application/ubicaciones/entity/departamento.entity'

export const FeriadosEstado = {
  ACTIVE: Status.ACTIVE,
}

@Check(UtilService.buildStatusCheck(FeriadosEstado))
@Entity({ name: 'feriados', schema: process.env.DB_SCHEMA_PARAMETRICAS })
export class Feriados extends AuditoriaEntity {
  @PrimaryGeneratedColumn({ type: 'bigint', name: 'id' })
  id: number

  @Column({ length: 100, type: 'varchar', nullable: false })
  nombre: string

  @Column({ name: 'dia_feriado', type: 'integer', nullable: false })
  diaFeriado: number

  @Column({ type: 'integer', nullable: false })
  dia: number

  @Column({ type: 'integer', nullable: false })
  mes: number

  @Column({ type: 'integer', nullable: false })
  anio: number

  @Column({
    name: 'es_feriado_nacional',
    type: 'boolean',
    default: false,
    nullable: false,
  })
  esFeriadoNacional: boolean

  @Column({
    name: 'id_departamento',
    type: 'bigint',
    nullable: true,
  })
  idDepartamento: number | null

  @ManyToOne(() => Departamento, (departamento) => departamento.feriado)
  @JoinColumn({ name: 'id_departamento', referencedColumnName: 'id' })
  departamento: Departamento

  usuarioAuditoria: any

  constructor(data?: Partial<Feriados>) {
    super(data)
  }

  @BeforeInsert()
  insertarEstado() {
    this.estado = this.estado || FeriadosEstado.ACTIVE
  }
}
