import {
  BeforeInsert,
  Check,
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm'
import { SolicitudSalida } from './solicitud-salida.entity'
import { Usuario } from '../../../core/usuario/entity/usuario.entity'
import { AuditoriaEntity } from '../../../common/entity/auditoria.entity'
import { UtilService } from '../../../common/lib/util.service'
import { Status } from '../../../common/constants'

export const SolicitudSalidaUsuarioEstado = {
  ACTIVE: Status.ACTIVE,
  INACTIVE: Status.INACTIVE,
}

@Check(UtilService.buildStatusCheck(SolicitudSalidaUsuarioEstado))
@Entity({
  name: 'usuarios_solicitudes_salidas',
  schema: process.env.DB_SCHEMA_SOLICITUDES_SALIDAS,
})
export class UsuarioSolicitudSalida extends AuditoriaEntity {
  @PrimaryGeneratedColumn({ type: 'bigint', name: 'id' })
  id: string

  @Column({
    name: 'id_solicitud_salida',
    type: 'bigint',
  })
  idSolicitudSalida: string

  @Column({
    name: 'id_usuario',
    type: 'bigint',
    nullable: false,
  })
  idUsuario: string

  @ManyToOne(
    () => SolicitudSalida,
    (solicitudSalida) => solicitudSalida.usuarioSolicitudSalida,
    {
      onDelete: 'CASCADE',
    }
  )
  @JoinColumn({ name: 'id_solicitud_salida', referencedColumnName: 'id' })
  solicitudesSalida: SolicitudSalida

  @ManyToOne(() => Usuario, (usuario) => usuario.usuarioSolicitudSalida)
  @JoinColumn({ name: 'id_usuario', referencedColumnName: 'id' })
  usuario: Usuario

  @BeforeInsert()
  insertarEstado() {
    this.estado = this.estado || SolicitudSalidaUsuarioEstado.ACTIVE
  }

  constructor(data?: Partial<UsuarioSolicitudSalida>) {
    super(data)
  }
}
