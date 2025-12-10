import { UtilService } from '../../../common/lib/util.service'
import {
  BeforeInsert,
  Check,
  Column,
  Entity,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
} from 'typeorm'
import { Usuario } from './usuario.entity'
import { Genero, Status, TipoDocumento } from '../../../common/constants'
import dotenv from 'dotenv'
import { AuditoriaEntity } from '../../../common/entity/auditoria.entity'
import { FichaPersonal } from '../../../application/ficha-personal/entities/ficha-personal.entity'

dotenv.config()

export const PersonaEstado = {
  ACTIVE: Status.ACTIVE,
  INACTIVE: Status.INACTIVE,
}

@Check(UtilService.buildStatusCheck(PersonaEstado))
@Entity({ name: 'personas', schema: process.env.DB_SCHEMA_USUARIOS })
export class Persona extends AuditoriaEntity {
  @PrimaryGeneratedColumn({ type: 'bigint', name: 'id' })
  id: string

  @Column({ length: 100, type: 'varchar', nullable: true })
  nombres: string

  @Column({
    name: 'primer_apellido',
    type: 'varchar',
    length: 100,
    nullable: true,
  })
  primerApellido?: string | null

  @Column({
    name: 'segundo_apellido',
    type: 'varchar',
    length: 100,
    nullable: true,
  })
  segundoApellido?: string | null

  @Check(
    `tipo_documento in ('${TipoDocumento.CI}', '${TipoDocumento.PASAPORTE}', '${TipoDocumento.OTRO}')`
  )
  @Column({
    name: 'tipo_documento',
    length: 15,
    type: 'varchar',
    default: TipoDocumento.CI,
  })
  tipoDocumento: string

  @Column({
    name: 'correo_electronico_personal',
    length: 255,
    type: 'varchar',
    unique: true,
    nullable: true,
  })
  correoElectronicoPersonal: string

  @Column({
    name: 'tipo_documento_otro',
    type: 'varchar',
    length: 50,
    nullable: true,
  })
  tipoDocumentoOtro?: string | null

  @Column({ name: 'nro_documento', length: 50, unique: true })
  nroDocumento: string

  @Column({
    name: 'fecha_nacimiento',
    type: 'date',
    nullable: true,
  })
  fechaNacimiento?: Date | null

  @Column({
    name: 'telefono_celular',
    length: 50,
    type: 'varchar',
    nullable: true,
  })
  telefono?: string | null

  @Check(`genero in ('${Genero.MASCULINO}', '${Genero.FEMENINO}')`)
  @Column({ length: 15, type: 'varchar', nullable: true })
  genero?: string | null

  @Column({ length: 255, type: 'varchar', nullable: true })
  observacion?: string | null

  @OneToMany(() => Usuario, (usuario) => usuario.persona)
  usuarios: Usuario[]

  @OneToOne(() => FichaPersonal, (fichaPersonal) => fichaPersonal.persona)
  fichaPersonal: FichaPersonal

  constructor(data?: Partial<Persona>) {
    super(data)
  }

  @BeforeInsert()
  insertarEstado() {
    this.estado = this.estado || PersonaEstado.ACTIVE
  }
}
