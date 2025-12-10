import { ApiProperty } from '@nestjs/swagger'
import { AuditoriaEntity } from '../../../common/entity/auditoria.entity'
import dotenv from 'dotenv'
import {
  BeforeInsert,
  Check,
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm'
import { estadosSaldos } from '../../../common/constants'
import { UtilService } from '../../../common/lib/util.service'
import { Permiso } from './permiso.entity'
import { Usuario } from '../../../core/usuario/entity/usuario.entity'
import { CalculoSistema, RegistroGasto } from '../dto/registroGasto.dto'

dotenv.config()

export const SaldosEstado = { ...estadosSaldos }

@Check(UtilService.buildStatusCheck(SaldosEstado))
@Entity({
  name: 'saldos',
  schema: process.env.DB_SCHEMA_SOLICITUDES_SALIDAS,
})
export class Saldos extends AuditoriaEntity {
  @PrimaryGeneratedColumn({ type: 'bigint', name: 'id' })
  id: string

  @ApiProperty({ description: 'Cantidad Inicial de dias que se le abonaron' })
  @Column({
    name: 'total_dias',
    type: 'int',
  })
  totalDias: number

  @ApiProperty({ description: 'Cantidad Inicial de horas que se le abonaron' })
  @Column({
    name: 'total_horas',
    type: 'int',
  })
  totalHoras: number

  @ApiProperty({
    description: 'Cantidad Inicial de minutos que se le abonaron',
  })
  @Column({
    name: 'total_minutos',
    type: 'int',
  })
  totalMinutos: number

  @ApiProperty({ description: 'Cantidad de Dias de saldo' })
  @Column({
    name: 'dias_saldo',
    type: 'int',
  })
  diasSaldo: number

  @ApiProperty({ description: 'Cantidad de Horas de saldo' })
  @Column({
    name: 'horas_saldo',
    type: 'int',
  })
  horasSaldo: number

  @ApiProperty({ description: 'Cantidad de Minutos de saldo' })
  @Column({
    name: 'minutos_saldo',
    type: 'int',
  })
  minutosSaldo: number

  @ApiProperty({ description: 'Gestion del saldo' })
  @Column({
    name: 'gestion',
    type: 'int',
  })
  gestion: number

  @ApiProperty({ description: 'Mes del saldo' })
  @Column({
    name: 'mes',
    type: 'int',
  })
  mes: number

  @Column({
    name: 'array_registros_gastos',
    type: 'jsonb',
    nullable: true,
    default: [],
  })
  arrayRegistrosGastos?: RegistroGasto[]

  @ApiProperty({ description: 'Cas asignado según antiguedad' })
  @Column({
    name: 'cas',
    type: 'int',
  })
  cas: number

  @Column({
    name: 'array_calculo_sistema',
    type: 'jsonb',
    nullable: true,
    default: [],
  })
  arrayCalculoSistema?: CalculoSistema[]

  @ApiProperty({ description: 'usuario' })
  @Column({
    name: 'id_usuario',
    type: 'bigint',
  })
  idUsuario: string

  @ManyToOne(() => Usuario, (usuario) => usuario.saldos)
  @JoinColumn({
    name: 'id_usuario',
    referencedColumnName: 'id',
  })
  usuario: Usuario

  @ApiProperty({ description: 'Tipo de permiso' })
  @Column({
    name: 'id_permiso',
    type: 'bigint',
  })
  idPermiso: string

  @ManyToOne(() => Permiso, (permiso) => permiso.saldos, {
    nullable: false,
  })
  @JoinColumn({
    name: 'id_permiso',
    referencedColumnName: 'id',
  })
  permiso: Permiso

  @BeforeInsert()
  insertarEstado() {
    this.estado = this.estado || SaldosEstado.ACTIVE
  }

  constructor(data?: Partial<Saldos>) {
    super(data)
  }
}
