import { ApiProperty } from '@nestjs/swagger'
import { AuditoriaEntity } from '../../../common/entity/auditoria.entity'
import dotenv from 'dotenv'
import {
  BeforeInsert,
  Check,
  Column,
  Entity,
  PrimaryGeneratedColumn,
} from 'typeorm'
import { Status } from '../../../common/constants'
import { UtilService } from '../../../common/lib/util.service'
dotenv.config()

export const TipoCitesEstado = {
  ACTIVE: Status.ACTIVE,
  INACTIVE: Status.INACTIVE,
}

@Check(UtilService.buildStatusCheck(TipoCitesEstado))
@Entity({
  name: 'cites',
  schema: process.env.DB_SCHEMA_SOLICITUDES_SALIDAS,
})
export class Cites extends AuditoriaEntity {
  @PrimaryGeneratedColumn({ type: 'bigint', name: 'id' })
  id: string

  @ApiProperty({ description: 'Define el cite generado por la solicitud' })
  @Column({
    name: 'cite',
    type: 'varchar',
  })
  cite: string

  @ApiProperty({ description: 'Define el tipo de solicitud por cite' })
  @Column({
    name: 'tipo',
    type: 'varchar',
  })
  tipo: string

  @ApiProperty({ description: 'gestion del cite' })
  @Column({
    name: 'gestion',
    type: 'integer',
  })
  gestion: number

  constructor(data?: Partial<Cites>) {
    super(data)
  }

  @ApiProperty({ description: 'Estado del cite' })
  @BeforeInsert()
  insertarEstado() {
    this.estado = this.estado || TipoCitesEstado.ACTIVE
  }
}
