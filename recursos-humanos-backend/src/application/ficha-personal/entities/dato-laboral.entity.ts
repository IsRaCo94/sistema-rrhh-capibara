import { ApiProperty } from '@nestjs/swagger'
import dotenv from 'dotenv'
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
import {
  Status,
  TiposMovimientosItem,
  TiposMovimientosConsultor,
} from '../../../common/constants'
import { Documento } from '../../solicitud-salida/entities/documento.entity'

dotenv.config()

export const DatosLaboralesEstado = {
  ACTIVE: Status.ACTIVE,
  INACTIVE: Status.INACTIVE,
  HISTORICO: Status.HISTORY,
}

const TiposMovimientos = {
  ...TiposMovimientosItem,
  ...TiposMovimientosConsultor,
}

@Check(UtilService.buildStatusCheck(DatosLaboralesEstado))
@Check(UtilService.buildDymanicStatusCheck('tipo_movimiento', TiposMovimientos))
@Entity({
  name: 'datos_laborales',
  schema: process.env.DB_SCHEMA_DOCUMENTOS,
})
export class DatoLaboral extends AuditoriaEntity {
  @PrimaryGeneratedColumn({ type: 'bigint', name: 'id' })
  id: string

  @Column({
    name: 'fecha_ingreso',
    type: 'date',
    nullable: true,
  })
  fechaIngreso: Date | null

  @Column({ name: 'tipo_funcionario', type: 'varchar' })
  tipoFuncionario: string

  @Column({
    name: 'nro_programa',
    type: 'int4',
  })
  nroPrograma: number

  @Column({
    name: 'nro_contrato',
    type: 'varchar',
    length: 255,
  })
  nroContrato?: string

  @Column({
    name: 'nro_item',
    type: 'int',
  })
  nroItem: number

  @ApiProperty({ description: 'cargo obtenido de organigrama' })
  @Column({
    name: 'cargo',
    type: 'varchar',
    length: 255,
  })
  cargo: string

  @Column({
    name: 'fecha_desvinculacion',
    type: 'date',
    nullable: true,
  })
  fechaDesvinculacion: Date | null

  @Column({
    name: 'id_ficha_personal',
    type: 'bigint',
  })
  idFichaPersonal: string

  @Column({ name: 'tipo_movimiento', type: 'varchar' })
  tipoMovimiento: string

  @Column({
    name: 'fecha_documento',
    type: 'date',
    nullable: true,
  })
  fechaDocumento: Date

  @Column({
    name: 'nro_documento',
    type: 'varchar',
    length: 50,
    nullable: true,
  })
  nroDocumento: string

  @Column({
    name: 'unidad_organizacional',
    type: 'varchar',
    nullable: true,
  })
  unidadOrganizacional: string

  @Column({
    name: 'es_puesto_anterior',
    type: 'boolean',
    nullable: true,
  })
  esPuestoAnterior: boolean

  @OneToMany(() => Documento, (documento) => documento.datoLaboral)
  @JoinColumn({ name: 'id_documento', referencedColumnName: 'id' })
  documentos: Documento[]

  @ManyToOne(
    () => FichaPersonal,
    (fichaPersonal) => fichaPersonal.datosLaborales,
    { nullable: false }
  )
  @JoinColumn({
    name: 'id_ficha_personal',
    referencedColumnName: 'id',
  })
  fichaPersonal: FichaPersonal

  constructor(data?: Partial<DatoLaboral>) {
    super(data)
  }
}
