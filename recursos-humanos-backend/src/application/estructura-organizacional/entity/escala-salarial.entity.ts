import {
  BeforeInsert,
  Check,
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm'
import dotenv from 'dotenv'
import { UtilService } from '../../../common/lib/util.service'
import { AuditoriaEntity } from '../../../common/entity/auditoria.entity'
import { Puesto } from './puesto.entity'
import { Gestion } from './gestion.entity'
import { Status } from '../../../common/constants'
import { PuestoEventual } from './puesto-eventual.entity'

dotenv.config()

export const EstadosEscalaSalarial = {
  ACTIVO: Status.ACTIVE,
  INACTIVO: Status.INACTIVE,
}

@Check(UtilService.buildStatusCheck(EstadosEscalaSalarial))
@Entity({
  name: 'escalas_salariales',
  schema: process.env.DB_SCHEMA_GESTIONES,
})
export class EscalaSalarial extends AuditoriaEntity {
  @PrimaryGeneratedColumn({
    type: 'bigint',
    name: 'id',
    comment: 'Clave primaria de la tabla EscalaSalarial',
  })
  id: string

  @Column({
    type: 'uuid',
    name: 'uuid',
    comment: 'UUID de la EscalaSalarial',
  })
  uuid: string

  @Column({
    name: 'nivel_salarial',
    type: 'integer',
    nullable: false,
  })
  nivelSalarial: number

  @Column({
    name: 'cargo',
    length: 255,
    type: 'varchar',
    nullable: false,
  })
  cargo: string

  @Column({
    name: 'haber_mensual',
    precision: 9,
    scale: 2,
    type: 'decimal',
  })
  haberMensual: number

  @Column({
    name: 'frecuencia',
    type: 'integer',
    nullable: false,
  })
  frecuencia: number

  @OneToMany(() => Puesto, (puesto) => puesto.escalaSalarial, {
    nullable: true,
    onDelete: 'SET NULL',
    cascade: true,
  })
  puestos: Puesto[] | null

  @OneToMany(
    () => PuestoEventual,
    (puestoEventual) => puestoEventual.escalaSalarial,
    {
      nullable: true,
      onDelete: 'SET NULL',
      cascade: true,
    }
  )
  puestosEventuales: PuestoEventual[] | null

  @Column({
    name: 'id_gestion',
    type: 'bigint',
    nullable: false,
    comment: 'Clave foranea que referencia la tabla de gestion',
  })
  idGestion: string

  @ManyToOne(() => Gestion, (gestion) => gestion.escalaSalarial, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'id_gestion', referencedColumnName: 'id' })
  gestion: Gestion

  constructor(data?: Partial<EscalaSalarial>) {
    super(data)
  }

  @BeforeInsert()
  insertarEstado() {
    this.estado = this.estado || EstadosEscalaSalarial.ACTIVO
  }
}
