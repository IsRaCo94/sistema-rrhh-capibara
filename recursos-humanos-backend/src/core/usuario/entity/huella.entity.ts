import { AuditoriaEntity } from '../../../common/entity/auditoria.entity'
import {
  Check,
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm'
import { Usuario } from './usuario.entity'
import { Status } from '../../../common/constants'
import { UtilService } from '../../../common/lib/util.service'
export const EstadoHuella = {
  ACTIVE: Status.ACTIVE,
  INACTIVE: Status.INACTIVE,
}

@Check(UtilService.buildStatusCheck(EstadoHuella))
@Entity({ name: 'huella', schema: process.env.DB_SCHEMA_USUARIOS })
export class Huella extends AuditoriaEntity {
  @PrimaryGeneratedColumn({ type: 'bigint', name: 'id' })
  id: string

  @Column({ name: 'id_usuario', type: 'bigint' })
  idUsuario: string

  @Column({ name: 'huella_imagen', length: 73728, type: 'varchar' })
  huellaImagen: string

  @Column({ name: 'huella_plantilla', length: 2048, type: 'varchar' })
  huellaPlantilla: string

  @ManyToOne(() => Usuario, (usuario) => usuario.huellas, {
    nullable: false,
  })
  @JoinColumn({
    name: 'id_usuario',
    referencedColumnName: 'id',
  })
  usuario: Usuario

  constructor(data?: Partial<Huella>) {
    super(data)
  }
}
