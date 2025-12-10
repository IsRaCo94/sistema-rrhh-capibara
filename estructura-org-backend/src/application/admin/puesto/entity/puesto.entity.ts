import dotenv from 'dotenv'
import { AuditoriaEntity } from 'src/common/entity/auditoria.entity'
import { UtilService } from 'src/common/lib/util.service'
import {
  BeforeInsert,
  Check,
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm'
import { EscalaSalarial } from '../../escala-salarial/entity'
import { UnidadOrganizacional } from '../../unidad-organizacional/entity'
import { PuestoEstado } from '../constant'

dotenv.config()

@Check(UtilService.buildStatusCheck(PuestoEstado))
@Entity({
  name: 'puestos',
  schema: process.env.DB_SCHEMA_ADMINISTRACION,
})
export class Puesto extends AuditoriaEntity {
  @PrimaryGeneratedColumn({
    type: 'bigint',
    name: 'id',
    comment: 'Clave primaria de la tabla Puesto',
  })
  id: string

  @Column({
    type: 'uuid',
    name: 'uuid',
    comment: 'UUID de la EscalaSalarial',
  })
  uuid: string

  @Column({ width: 255, type: 'varchar' })
  nombre: string

  @Column({
    name: 'id_unidad_organizacional',
    type: 'bigint',
  })
  idUnidadOrganizacional: string

  @ManyToOne(
    () => UnidadOrganizacional,
    (unidadOrganizacional) => unidadOrganizacional.puestos
  )
  @JoinColumn({
    name: 'id_unidad_organizacional',
    referencedColumnName: 'id',
  })
  unidadOrganizacional: UnidadOrganizacional

  @Column({
    name: 'id_escala_salarial',
    type: 'bigint',
  })
  idEscalaSalarial: string

  @ManyToOne(() => EscalaSalarial, (escalaSalarial) => escalaSalarial.puestos)
  @JoinColumn({
    name: 'id_escala_salarial',
    referencedColumnName: 'id',
  })
  escalaSalarial: EscalaSalarial

  constructor(data?: Partial<Puesto>) {
    super(data)
    /*
    if (!this.uuid) {
      this.uuid = TextService.generateUuid()
    }
    */
  }

  @BeforeInsert()
  insertarEstado() {
    this.estado = this.estado || PuestoEstado.ACTIVO
  }
}
