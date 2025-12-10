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
import { Status } from '../../../common/constants'
import { UtilService } from '../../../common/lib/util.service'
import { AuditoriaEntity } from '../../../common/entity/auditoria.entity'
import { UnidadOrganizacional } from './unidad-organizacional.entity'
import { Rol } from '../../../core/authorization/entity/rol.entity'

dotenv.config()

export const AfectaPermisoEstado = {
  ACTIVO: Status.ACTIVE,
  INACTIVO: Status.INACTIVE,
}

@Check(UtilService.buildStatusCheck(AfectaPermisoEstado))
@Entity({
  name: 'flujo_permiso_especial',
  schema: process.env.DB_SCHEMA_GESTIONES,
})
export class FlujoPermisoEspecial extends AuditoriaEntity {
  @PrimaryGeneratedColumn({
    type: 'bigint',
    name: 'id',
    comment: 'Clave primaria de la tabla',
  })
  id: string

  @Column({
    type: 'bigint',
    name: 'id_unidad_org',
    comment: 'Id origen de configuración',
  })
  idUnidadOrg: string

  @Column('bigint', {
    array: true,
    default: '{}',
    name: 'areas',
    comment: 'Id áreas que afectará el flujo especial',
  })
  areas: string[]

  @Column('bigint', {
    array: true,
    default: '{}',
    name: 'tipo_permisos',
    comment: 'Id origen de configuración',
  })
  tipoPermisos: string[]

  @Column({
    type: 'bigint',
    name: 'id_rol_para',
    comment: 'Id origen de configuración',
  })
  idRolPara: string

  @Column({
    type: 'bigint',
    name: 'id_rol_via',
    comment: 'Id origen de configuración',
    nullable: true,
  })
  idRolVia: string | null

  @Column({
    type: 'varchar',
    length: 5,
    name: 'tipo',
    comment: 'Id origen de configuración',
  })
  tipo: string

  @Column({
    type: 'bigint',
    name: 'origen',
    comment: 'Id origen de configuración',
    nullable: true,
  })
  origen: string

  @ManyToOne(
    () => UnidadOrganizacional,
    (unidadOrganizacional) => unidadOrganizacional.flujoPermisoEspecial
  )
  @JoinColumn({ name: 'id_unidad_org', referencedColumnName: 'id' })
  unidadOrganizacional: UnidadOrganizacional

  @ManyToOne(() => Rol, (rol) => rol.flujoPermisoEspecial, {})
  @JoinColumn({ name: 'id_rol_para', referencedColumnName: 'id' })
  rolPara: Rol

  constructor(data?: Partial<FlujoPermisoEspecial>) {
    super(data)
  }

  @BeforeInsert()
  insertarEstado() {
    this.estado = this.estado || AfectaPermisoEstado.ACTIVO
  }
}
