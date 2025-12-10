import { ApiProperty } from '@nestjs/swagger'
import dotenv from 'dotenv'
import { Status } from '../../../common/constants'
import { AuditoriaEntity } from '../../../common/entity/auditoria.entity'
import { UtilService } from '../../../common/lib/util.service'
import {
  Check,
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm'
import { FichaPersonal } from './ficha-personal.entity'
import { Documento } from '../../solicitud-salida/entities/documento.entity'

dotenv.config()

export const ExperienciaLaboralEstado = {
  ACTIVE: Status.ACTIVE,
  INACTIVE: Status.INACTIVE,
}

@Check(UtilService.buildStatusCheck(ExperienciaLaboralEstado))
@Entity({
  name: 'experiencia_laboral',
  schema: process.env.DB_SCHEMA_DOCUMENTOS,
})
export class ExperienciaLaboral extends AuditoriaEntity {
  @PrimaryGeneratedColumn({ type: 'bigint', name: 'id' })
  id: string

  @ApiProperty({ description: 'Pais de experiencia laboral' })
  @Column({ type: 'varchar' })
  pais: string

  @ApiProperty({ description: 'Nombre de la entidad' })
  @Column({
    type: 'varchar',
  })
  entidad: string

  @ApiProperty({ description: 'Nombre de la entidad' })
  @Column({
    name: 'tipo_entidad',
    type: 'varchar',
  })
  tipoEntidad: string

  @ApiProperty({ description: 'Cargo ocupado en la empresa' })
  @Column({
    name: 'cargo',
    length: 100,
    type: 'varchar',
  })
  cargo: string

  @ApiProperty({ description: 'Fecha de inicio de la experiencia laboral' })
  @Column({
    name: 'fecha_inicio',
    type: 'date',
  })
  fechaInicio: Date

  @ApiProperty({ description: 'Fecha fin de la experiencia laboral' })
  @Column({
    name: 'fecha_fin',
    type: 'date',
  })
  fechaFin: Date

  @Column({
    name: 'id_documento',
    nullable: true,
    comment: 'Identificador del documento',
  })
  idDocumento: string

  @ApiProperty({ description: '' })
  @Column({
    name: 'id_ficha_personal',
    type: 'bigint',
  })
  idFichaPersonal: string

  @OneToMany(() => Documento, (documento) => documento.experienciaLaboral)
  @JoinColumn({ name: 'id_documento', referencedColumnName: 'id' })
  documento: Documento[]

  @ManyToOne(
    () => FichaPersonal,
    (fichaPersonal) => fichaPersonal.experienciaLaboral,
    { nullable: false }
  )
  @JoinColumn({
    name: 'id_ficha_personal',
    referencedColumnName: 'id',
  })
  fichaPersonal: FichaPersonal

  constructor(data?: Partial<ExperienciaLaboral>) {
    super(data)
  }
}
