import {
  BeforeInsert,
  Check,
  Column,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm'
import { EstadosBiometrico } from '../../../common/constants/index'
import { AuditoriaEntity } from '../../../common/entity/auditoria.entity'
import { UtilService } from '../../../common/lib/util.service'
import { BiometricoUsuario } from '../../../core/usuario/entity/biometrico-usuario.entity'
import { TiposBiometricos } from '../../../common/constants'
import { Marcacion } from '../../../application/control-asistencia/entity/marcacion.entity'

export const BiometricoEstado = {
  ACTIVE: EstadosBiometrico.ACTIVE,
  INACTIVE: EstadosBiometrico.INACTIVE,
  ELIMINADO: EstadosBiometrico.ELIMINADO,
}

@Check(UtilService.buildStatusCheck(BiometricoEstado))
@Check(UtilService.buildDymanicStatusCheck('tipo', TiposBiometricos))
@Entity({ name: 'biometricos', schema: process.env.DB_SCHEMA_ASISTENCIAS })
export class Biometrico extends AuditoriaEntity {
  @PrimaryGeneratedColumn({ type: 'bigint', name: 'id' })
  id: string

  @Column({ type: 'varchar', length: 200, nullable: false })
  nombre: string

  @Column({ type: 'varchar', length: 100, nullable: false })
  url: string

  @Column({ type: 'int', nullable: false })
  puerto: number

  @Column({ type: 'varchar', length: 30, nullable: false })
  tipo: string

  @Column({ type: 'varchar', length: 30, nullable: false })
  modelo: string

  @Column({ type: 'varchar', length: 30, nullable: true })
  usuario: string

  @Column({ type: 'varchar', length: 200, nullable: false })
  contrasenia: string

  @Column({ type: 'varchar', length: 200, nullable: false })
  ubicacion: string

  @OneToMany(() => BiometricoUsuario, (biometrico) => biometrico.biometrico)
  usuarios: BiometricoUsuario[]

  @OneToMany(() => Marcacion, (marcacion) => marcacion.biometrico)
  marcacion: Marcacion

  constructor(data?: Partial<Biometrico>) {
    super(data)
  }

  @BeforeInsert()
  insertarEstado() {
    this.estado = this.estado || BiometricoEstado.ACTIVE
  }
}
