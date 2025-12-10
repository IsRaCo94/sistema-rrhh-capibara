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
import { AsignacionPuestoEstado } from '../../../common/constants'
import { AuditoriaEntity } from '../../../common/entity/auditoria.entity'
import { UtilService } from '../../../common/lib/util.service'
import { Puesto } from '../../../../src/application/estructura-organizacional/entity/puesto.entity'
import { Usuario } from '../../../core/usuario/entity/usuario.entity'
import { Flujo } from '../../aprobacion/entity/flujo.entity'
import { UsuarioRol } from '../../../core/authorization/entity/usuario-rol.entity'
import { UnidadOrganizacional } from './unidad-organizacional.entity'

dotenv.config()
export const AsignacionPuestoEstados = { ...AsignacionPuestoEstado }
@Check(UtilService.buildStatusCheck(AsignacionPuestoEstados))
@Entity({
  name: 'asignaciones_puestos',
  schema: process.env.DB_SCHEMA_GESTIONES,
})
export class AsignacionPuesto extends AuditoriaEntity {
  @PrimaryGeneratedColumn({ type: 'bigint', name: 'id' })
  id: string

  @Column({
    name: 'tipo_asignacion',
    type: 'varchar',
  })
  tipoAsignacion: string

  @Column({
    name: 'asignacion',
    type: 'varchar',
    nullable: true,
  })
  asignacion: string

  @Column({
    name: 'nro_item',
    type: 'integer',
  })
  nroItem: number

  @Column({
    name: 'id_puesto',
    type: 'bigint',
    nullable: false,
  })
  idPuesto: string

  @ManyToOne(() => Puesto, (puesto) => puesto.asignacionesPuestos, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'id_puesto', referencedColumnName: 'id' })
  puesto: Puesto

  @Column({
    name: 'id_usuario',
    type: 'bigint',
    nullable: false,
  })
  idUsuario: string

  @Column({
    name: 'id_asignacion_original',
    type: 'bigint',
    nullable: true,
    comment: 'Identificador de la asignación origen AUSENTE.',
  })
  idAsignacionOriginal: string | null

  @Column({
    name: 'id_unidad_comision',
    type: 'bigint',
    nullable: true,
    comment: 'Identificador de la unidad destino (unidad de comision)',
  })
  idUnidadComision: string | null

  @Column({ name: 'fecha_inicio', type: 'date', nullable: true })
  fechaInicio: Date

  @Column({ name: 'fecha_fin', type: 'date', nullable: true })
  fechaFin: Date

  @ManyToOne(() => Usuario, (usuario) => usuario.asignacionPuesto, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'id_usuario', referencedColumnName: 'id' })
  usuario: Usuario

  @ManyToOne(
    () => AsignacionPuesto,
    (asignacionPuesto) => asignacionPuesto.asignacionPuesto,
    { nullable: true }
  )
  @JoinColumn({ name: 'id_asignacion_original' })
  parent: AsignacionPuesto

  @ManyToOne(
    () => UnidadOrganizacional,
    (unidadOrganizacional) => unidadOrganizacional.asignacionPuesto,
    {
      nullable: true,
    }
  )
  @JoinColumn({ name: 'id_unidad_comision', referencedColumnName: 'id' })
  unidadOrganizacional: UnidadOrganizacional

  @OneToMany(
    () => AsignacionPuesto,
    (asignacionPuesto) => asignacionPuesto.parent
  )
  asignacionPuesto: AsignacionPuesto[]

  @OneToMany(() => Flujo, (flujo) => flujo.asignacionPuesto)
  flujo: Flujo[]

  @ManyToOne(() => UsuarioRol, (usuarioRol) => usuarioRol.asignacionPuesto, {
    nullable: true,
  })
  @JoinColumn({ name: 'id_usuario_rol', referencedColumnName: 'id' })
  usuarioRol: UsuarioRol

  @Column({
    name: 'id_usuario_rol',
    type: 'bigint',
    nullable: true,
    comment:
      'Identificador del usuarioRol para identificar el puesto mas alto.',
  })
  idUsuarioRol: string | null

  constructor(data?: Partial<AsignacionPuesto>) {
    super(data)
  }

  @BeforeInsert()
  insertarEstado() {
    this.estado = this.estado || AsignacionPuestoEstado.ACTIVE
  }
}
