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

export const EstudioAcademicoEstado = {
  ACTIVE: Status.ACTIVE,
  INACTIVE: Status.INACTIVE,
}

@Check(UtilService.buildStatusCheck(EstudioAcademicoEstado))
@Entity({
  name: 'estudios_academicos',
  schema: process.env.DB_SCHEMA_DOCUMENTOS,
})
export class EstudiosAcademicos extends AuditoriaEntity {
  @PrimaryGeneratedColumn({ type: 'bigint', name: 'id' })
  id: string

  @ApiProperty({ description: 'Tipo de estudio puede ser Idioma o Académico' })
  @Column({ type: 'varchar' })
  tipo: string

  @ApiProperty({ description: 'encaso de que sea otro' })
  @Column({ type: 'varchar', nullable: true })
  otro?: string

  @ApiProperty({ description: 'Area en la que se realizó el estudio' })
  @Column({
    name: 'area_estudio',
    type: 'varchar',
  })
  areaEstudio: string

  @ApiProperty({ description: 'Fecha de emision de certificado' })
  @Column({
    name: 'fecha_emision',
    type: 'date',
  })
  fechaEmision: Date

  @ApiProperty({ description: 'Institucion de estudio' })
  @Column({
    name: 'institucion',
    length: 100,
    type: 'varchar',
  })
  institucion: string

  @ApiProperty({ description: 'Nivel de estudio' })
  @Column({
    name: 'nivel',
    type: 'varchar',
  })
  nivel: string

  @ApiProperty({ description: 'Horas academicas del certificado' })
  @Column({
    name: 'horas_academicas',
    length: 10,
    type: 'varchar',
    nullable: true,
  })
  horasAcademicas?: string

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

  @OneToMany(() => Documento, (documento) => documento.estudioAcademico)
  @JoinColumn({ name: 'id_documento', referencedColumnName: 'id' })
  documento: Documento[]

  @ManyToOne(
    () => FichaPersonal,
    (fichaPersonal) => fichaPersonal.estudiosAcademicos,
    { nullable: false }
  )
  @JoinColumn({
    name: 'id_ficha_personal',
    referencedColumnName: 'id',
  })
  fichaPersonal: FichaPersonal

  constructor(data?: Partial<EstudiosAcademicos>) {
    super(data)
  }
}
