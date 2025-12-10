import { AuditoriaEntity } from '../../../common/entity/auditoria.entity'
import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm'
import { Usuario } from './usuario.entity'
import { Biometrico } from '../../../application/biometrico/entity/biometrico.entity'

@Entity({ name: 'usuario_biometrico', schema: process.env.DB_SCHEMA_USUARIOS })
export class BiometricoUsuario extends AuditoriaEntity {
  @PrimaryGeneratedColumn({ type: 'bigint', name: 'id' })
  id: string

  @Column({ name: 'id_usuario', type: 'bigint' })
  idUsuario: string

  @Column({ name: 'id_biometrico', type: 'bigint' })
  idBiometrico: string

  @ManyToOne(() => Usuario, (usuario) => usuario.biometricos, {
    nullable: false,
  })
  @JoinColumn({
    name: 'id_usuario',
    referencedColumnName: 'id',
  })
  usuarios?: Usuario

  @ManyToOne(() => Biometrico, (biometrico) => biometrico.usuarios, {
    nullable: false,
  })
  @JoinColumn({
    name: 'id_biometrico',
    referencedColumnName: 'id',
  })
  biometrico?: Biometrico

  constructor(data?: Partial<BiometricoUsuario>) {
    super(data)
  }
}
