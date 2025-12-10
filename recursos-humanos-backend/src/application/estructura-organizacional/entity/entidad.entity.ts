import {
  BeforeInsert,
  Check,
  Column,
  Entity,
  OneToOne,
  PrimaryGeneratedColumn,
} from 'typeorm'
import dotenv from 'dotenv'
import { UtilService } from '../../../common/lib/util.service'
import { Status } from '../../../common/constants'
import { AuditoriaEntity } from '../../../common/entity/auditoria.entity'
import { Documento } from '../../../application/solicitud-salida/entities/documento.entity'

dotenv.config()

export const EntidadEstado = {
  ACTIVO: Status.ACTIVE,
  INACTIVO: Status.INACTIVE,
}

@Check(UtilService.buildStatusCheck(EntidadEstado))
@Entity({
  name: 'entidades',
  schema: process.env.DB_SCHEMA_GESTIONES,
})
export class Entidad extends AuditoriaEntity {
  @PrimaryGeneratedColumn({
    type: 'bigint',
    name: 'id',
    comment: 'Clave primaria de la tabla Entidad',
  })
  id: string

  @Column({
    name: 'nombre',
    length: 255,
    type: 'varchar',
    unique: true,
    comment: 'Nombre de la entidad',
  })
  nombre: string

  @Column({
    name: 'codigo_entidad',
    length: 20,
    type: 'varchar',
    unique: true,
    comment: 'Codigo de la entidad',
  })
  codigoEntidad: string

  @Column({
    name: 'sigla',
    length: 20,
    type: 'varchar',
    unique: true,
    comment: 'Sigla de la entidad',
  })
  sigla: string

  @Column({
    name: 'direccion',
    length: 255,
    type: 'varchar',
    comment: `Direccion de la entidad`,
  })
  direccion: string

  @Column({
    name: 'telefono',
    length: 20,
    type: 'varchar',
    comment: `telefono de la Entidad)`,
  })
  telefono: string

  @Column({
    name: 'correo_electronico',
    length: 50,
    type: 'varchar',
    comment: `correo electronico de la entidad`,
  })
  correoElectronico: string

  @Column({
    name: 'nit',
    length: 20,
    type: 'varchar',
    comment: `nit de la entidad`,
  })
  nit: string

  @Column({
    name: 'logo',
    length: 255,
    type: 'varchar',
    nullable: true,
    comment: `logo de la entidad`,
  })
  logo: string | null

  @Column({ length: 150, type: 'varchar' })
  fuente: string

  @Column({ name: 'codigo_fuente', length: 20, type: 'varchar' })
  codigoFuente: string

  @Column({ length: 150, type: 'varchar' })
  organismo: string

  @Column({ name: 'codigo_organismo', length: 20, type: 'varchar' })
  codigoOrganismo: string

  @OneToOne(() => Documento, (documento) => documento.entidad)
  documento: Documento

  constructor(data?: Partial<Entidad>) {
    super(data)
  }

  @BeforeInsert()
  insertarEstado() {
    this.estado = this.estado || EntidadEstado.ACTIVO
  }
}
