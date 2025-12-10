import { UtilService } from '../../../common/lib/util.service'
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
import { Status } from '../../../common/constants'
import { AuditoriaEntity } from '../../../common/entity/auditoria.entity'
import { Registro } from '../../../application/control-asistencia/entity/registro.entity'
import { Biometrico } from '../../../application/biometrico/entity/biometrico.entity'

dotenv.config()
export const MarcacionEstado = {
  ACTIVE: Status.ACTIVE,
  INACTIVE: Status.INACTIVE,
}

@Check(UtilService.buildStatusCheck(MarcacionEstado))
@Entity({
  name: 'marcaciones',
  schema: process.env.DB_SCHEMA_ASISTENCIAS,
})
export class Marcacion extends AuditoriaEntity {
  @PrimaryGeneratedColumn({ type: 'bigint', name: 'id' })
  id: string

  @Column({ name: 'id_usuario_marcacion', length: 255, type: 'varchar' })
  idUsuarioMarcacion: string

  @Column({ type: 'bigint', name: 'id_biometrico', nullable: false })
  idBiometrico: string

  @Column({ length: 255, type: 'varchar' })
  hora: string

  @Column({ length: 255, type: 'varchar' })
  fecha: string

  @Column({ length: 128, nullable: false })
  hash: string

  constructor(data?: Partial<Marcacion>) {
    super(data)
  }

  @OneToMany(() => Registro, (registro) => registro.marcacion)
  registro: Registro[]

  @ManyToOne(() => Biometrico, (biometrico) => biometrico.marcacion)
  @JoinColumn({
    name: 'id_biometrico',
    referencedColumnName: 'id',
  })
  biometrico: Biometrico

  @BeforeInsert()
  insertarEstado() {
    this.estado = this.estado || MarcacionEstado.ACTIVE
  }
}
