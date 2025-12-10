import { ApiProperty } from '@nestjs/swagger'
import dotenv from 'dotenv'
import { EstadosCas } from '../../../common/constants'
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
import { Flujo } from '../../../application/aprobacion/entity/flujo.entity'

dotenv.config()

export const CasEstados = { ...EstadosCas }

@Check(UtilService.buildStatusCheck(CasEstados))
@Entity({
  name: 'cas',
  schema: process.env.DB_SCHEMA_DOCUMENTOS,
})
export class Cas extends AuditoriaEntity {
  @PrimaryGeneratedColumn({ type: 'bigint', name: 'id' })
  id: string

  @ApiProperty({ description: 'Número de certificado de CAS' })
  @Column({ type: 'varchar' })
  numero_cas: string

  @ApiProperty({ description: 'Cantidad de Años de servicios' })
  @Column({
    name: 'anios',
    type: 'int4',
  })
  anios: number

  @ApiProperty({ description: 'Cantidad de meses de servicios' })
  @Column({
    name: 'meses',
    type: 'int',
  })
  meses: number

  @ApiProperty({ description: 'Cantidad de dias de servicios' })
  @Column({
    name: 'dias',
    type: 'int',
  })
  dias: number

  @ApiProperty({ description: 'Fecha de emision del Certificado CAS' })
  @Column({
    name: 'fecha_emision',
    type: 'date',
  })
  fechaEmision: Date

  @Column({
    name: 'id_documento',
    nullable: true,
    comment: 'Identificador del documento',
  })
  idDocumento: string

  @ApiProperty({ description: 'Fecha de aprobación del Certificado CAS' })
  @Column({
    name: 'fecha_aprobado',
    type: 'date',
  })
  fechaAprobado: Date

  @ApiProperty({ description: '' })
  @Column({
    name: 'id_ficha_personal',
    type: 'bigint',
  })
  idFichaPersonal: string

  @OneToMany(() => Documento, (documento) => documento.cas)
  @JoinColumn({ name: 'id_documento', referencedColumnName: 'id' })
  documento: Documento[]

  @OneToMany(() => Flujo, (flujo) => flujo.cas)
  flujo: Flujo[]

  @ManyToOne(() => FichaPersonal, (fichaPersonal) => fichaPersonal.cas, {
    nullable: false,
  })
  @JoinColumn({
    name: 'id_ficha_personal',
    referencedColumnName: 'id',
  })
  fichaPersonal: FichaPersonal

  constructor(data?: Partial<Cas>) {
    super(data)
  }
}
