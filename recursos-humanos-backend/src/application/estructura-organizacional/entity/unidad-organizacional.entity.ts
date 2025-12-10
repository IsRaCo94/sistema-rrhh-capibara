import { UtilService } from '../../../common/lib/util.service'
import {
  BeforeInsert,
  Check,
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  Tree,
  TreeChildren,
  TreeParent,
} from 'typeorm'
import dotenv from 'dotenv'
import { AuditoriaEntity } from '../../../common/entity/auditoria.entity'
import { Status } from '../../../common/constants'
import { Puesto } from './puesto.entity'
import { Gestion } from './gestion.entity'
import { Regional } from './regional.entity'
import { PuestoEventual } from './puesto-eventual.entity'
import { Nivel } from './nivel.entity'
import { AsignacionPuesto } from './asignacion-puesto.entity'
import { FlujoPermisoEspecial } from './permiso-especial.entity'

dotenv.config()

export const UnidadOrganizacionalEstado = {
  ACTIVO: Status.ACTIVE,
  INACTIVO: Status.INACTIVE,
}

@Check(UtilService.buildStatusCheck(UnidadOrganizacionalEstado))
@Entity({
  name: 'unidades_organizacionales',
  schema: process.env.DB_SCHEMA_GESTIONES,
})
@Tree('materialized-path')
export class UnidadOrganizacional extends AuditoriaEntity {
  @PrimaryGeneratedColumn({
    type: 'bigint',
    name: 'id',
    comment: 'Clave primaria de la tabla Unidades Organizacionales',
  })
  id: string

  @Column({
    type: 'uuid',
    name: 'uuid',
    comment: 'UUID de la unidadOrganizacional',
  })
  uuid: string

  @Column({
    length: 80,
    type: 'varchar',
    comment: 'Nombre de la Unidad Organizacional',
  })
  nombre: string

  @Column({
    length: 15,
    type: 'varchar',
    comment: 'Sigla de la Unidad Organizacional',
  })
  sigla: string

  @Column({
    name: 'es_unidad_recursos_humanos',
    type: 'boolean',
    default: false,
  })
  esUnidadRecursosHumanos: boolean

  @Column({
    name: 'id_organismo_padre',
    type: 'bigint',
    nullable: true,
    comment: 'Clave foranea que referencia la tabla de manera ciclica',
  })
  idOrganismoPadre: string | null

  mpath: string

  @TreeChildren()
  dependencias: UnidadOrganizacional[]

  @TreeParent()
  padre: UnidadOrganizacional

  @Column({
    name: 'id_regional',
    type: 'bigint',
    nullable: true,
    comment: 'Clave foranea que referencia la tabla de regionales',
  })
  idRegional: string | null

  @ManyToOne(() => Regional, (regional) => regional.unidadOrganizacional, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'id_regional', referencedColumnName: 'id' })
  regional: Regional

  @OneToMany(() => Puesto, (puesto) => puesto.unidadOrganizacional, {
    nullable: true,
    onDelete: 'SET NULL',
    cascade: true,
  })
  puestos: Puesto[] | null

  @OneToMany(
    () => FlujoPermisoEspecial,
    (permisoEspecial) => permisoEspecial.unidadOrganizacional,
    {
      nullable: true,
      onDelete: 'SET NULL',
      cascade: true,
    }
  )
  flujoPermisoEspecial: FlujoPermisoEspecial[]

  @OneToMany(
    () => PuestoEventual,
    (puestoEventual) => puestoEventual.unidadOrganizacional,
    {
      nullable: true,
      onDelete: 'SET NULL',
      cascade: true,
    }
  )
  puestosEventuales: PuestoEventual[] | null

  @Column({
    name: 'id_gestion',
    type: 'bigint',
    nullable: true,
    comment: 'Clave foranea que referencia la tabla de organigrama',
  })
  idGestion: string

  @ManyToOne(() => Gestion, (gestion) => gestion.unidadOrganizacional, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'id_gestion', referencedColumnName: 'id' })
  gestion: Gestion

  @Column({
    name: 'id_nivel',
    type: 'bigint',
    nullable: true,
    comment: 'Clave foranea que referencia la tabla de niveles',
  })
  idNivel: string | null

  @ManyToOne(() => Nivel, (nivel) => nivel.unidadOrganizacional, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'id_nivel', referencedColumnName: 'id' })
  nivel: Nivel

  constructor(data?: Partial<UnidadOrganizacional>) {
    super(data)
  }

  @Column({
    name: 'padreId',
    type: 'bigint',
    nullable: true,
    comment: 'Clave primaria de la tabla Unidades Organizacionales',
  })
  padreId: string | null

  @OneToMany(
    () => AsignacionPuesto,
    (asignacionPuesto) => asignacionPuesto.unidadOrganizacional
  )
  asignacionPuesto: AsignacionPuesto

  @BeforeInsert()
  insertarEstado() {
    this.estado = this.estado || UnidadOrganizacionalEstado.ACTIVO
  }
}
