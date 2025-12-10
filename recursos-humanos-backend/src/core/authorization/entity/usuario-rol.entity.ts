import { Usuario } from '../../usuario/entity/usuario.entity'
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
import { Rol } from './rol.entity'
import { Status } from '../../../common/constants'
import dotenv from 'dotenv'
import { AuditoriaEntity } from '../../../common/entity/auditoria.entity'
import { UtilService } from '../../../common/lib/util.service'
import { Flujo } from '../../../application/aprobacion/entity/flujo.entity'
import { AsignacionPuesto } from '../../../application/estructura-organizacional/entity'

dotenv.config()

export const UsuarioRolEstado = {
  ACTIVE: Status.ACTIVE,
  INACTIVE: Status.INACTIVE,
}

@Check(UtilService.buildStatusCheck(UsuarioRolEstado))
@Entity({ name: 'usuarios_roles', schema: process.env.DB_SCHEMA_USUARIOS })
export class UsuarioRol extends AuditoriaEntity {
  @PrimaryGeneratedColumn({ type: 'bigint', name: 'id' })
  id: number

  @Column({
    name: 'id_rol',
    type: 'bigint',
    nullable: false,
  })
  idRol: number

  @Column({
    name: 'id_usuario',
    type: 'bigint',
    nullable: false,
  })
  idUsuario: number

  @ManyToOne(() => Rol, (rol) => rol.usuarioRol, { onDelete: 'SET NULL' })
  @JoinColumn({ name: 'id_rol', referencedColumnName: 'id' })
  rol: Rol

  @ManyToOne(() => Usuario, (usuario) => usuario.usuarioRol, {
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'id_usuario', referencedColumnName: 'id' })
  usuario: Usuario

  @OneToMany(() => Flujo, (flujo) => flujo.usuarioRol)
  flujo: Flujo

  @OneToMany(
    () => AsignacionPuesto,
    (asignacionPuesto) => asignacionPuesto.usuarioRol
  )
  asignacionPuesto: AsignacionPuesto

  constructor(data?: Partial<UsuarioRol>) {
    super(data)
  }

  @BeforeInsert()
  insertarEstado() {
    this.estado = this.estado || UsuarioRolEstado.ACTIVE
  }
}
