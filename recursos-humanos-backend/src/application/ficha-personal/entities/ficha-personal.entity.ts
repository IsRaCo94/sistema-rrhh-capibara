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
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
} from 'typeorm'
import { Persona } from '../../../core/usuario/entity/persona.entity'
import { EstudiosAcademicos } from './estudios-academicos.entity'
import { DatoLaboral } from './dato-laboral.entity'
import { Cas } from './cas.entity'
import { ExperienciaLaboral } from './experiencia-laboral.entity'

dotenv.config()

export const FichaPersonalEstado = {
  ACTIVE: Status.ACTIVE,
  INACTIVE: Status.INACTIVE,
}

@Check(UtilService.buildStatusCheck(FichaPersonalEstado))
@Entity({ name: 'ficha_personal', schema: process.env.DB_SCHEMA_DOCUMENTOS })
export class FichaPersonal extends AuditoriaEntity {
  @PrimaryGeneratedColumn({ type: 'bigint', name: 'id' })
  id: string

  @ApiProperty({ description: 'Persona perteneciente de la ficha personal' })
  @Column({
    name: 'id_persona',
    type: 'bigint',
  })
  idPersona: string

  @OneToOne(() => Persona, (persona) => persona.fichaPersonal)
  @JoinColumn({
    name: 'id_persona',
    referencedColumnName: 'id',
  })
  persona: Persona

  @OneToMany(() => Cas, (cas) => cas.fichaPersonal)
  cas: Cas[]

  @OneToMany(
    () => ExperienciaLaboral,
    (experienciaLaboral) => experienciaLaboral.fichaPersonal
  )
  experienciaLaboral: ExperienciaLaboral[]

  @OneToMany(
    () => EstudiosAcademicos,
    (estudiosAcademicos) => estudiosAcademicos.fichaPersonal
  )
  estudiosAcademicos: EstudiosAcademicos[]

  @OneToMany(
    () => DatoLaboral,
    (datosLaborales) => datosLaborales.fichaPersonal
  )
  datosLaborales: DatoLaboral[]

  constructor(data?: Partial<FichaPersonal>) {
    super(data)
  }
}
