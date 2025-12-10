import {
  Check,
  Column,
  Entity,
  OneToMany,
  ManyToOne,
  JoinColumn,
  BeforeInsert,
  PrimaryGeneratedColumn,
} from 'typeorm'
import { AuditoriaEntity } from '../../../common/entity/auditoria.entity'
import { UtilService } from '../../../common/lib/util.service'
import { SolicitudSalida } from '../../solicitud-salida/entities/solicitud-salida.entity'
import { UsuarioRol } from '../../../core/authorization/entity/usuario-rol.entity'
import {
  EstadoDocumentoBandeja,
  EstadoSolicitudSalida,
  ParticipacionFlujo,
} from '../../../common/constants'
import { EventoFlujo } from './evento-flujo.entity'
import { Rol } from '../../../core/authorization/entity/rol.entity'
import { Cas } from '../../../application/ficha-personal/entities/cas.entity'
import {
  AsignacionPuesto,
  AsignacionPuestoEventual,
} from '../../../application/estructura-organizacional/entity'

export const FlujoEstado = { ...EstadoSolicitudSalida }

@Check(UtilService.buildStatusCheck(FlujoEstado))
@Entity({ name: 'flujos', schema: process.env.DB_SCHEMA_APROBACIONES })
export class Flujo extends AuditoriaEntity {
  @PrimaryGeneratedColumn({ type: 'bigint', name: 'id' })
  id: string

  @Column({
    name: 'id_solicitud_salida',
    type: 'bigint',
    nullable: true,
  })
  idSolicitudSalida: string | null

  @Column({
    name: 'id_cas',
    type: 'bigint',
    nullable: true,
  })
  idCas: string | null

  @Column({
    name: 'id_usuario_rol',
    type: 'bigint',
  })
  idUsuarioRol: string

  @Column({
    name: 'id_rol',
    type: 'bigint',
    nullable: true,
  })
  idRol: string | null

  @Column({
    name: 'tipo_participacion',
    type: 'varchar',
    length: 30,
    nullable: false,
  })
  @Check(UtilService.buildCheck('tipo_participacion', ParticipacionFlujo))
  tipoParticipacion: ParticipacionFlujo

  @Column({
    name: 'orden_participacion',
    type: 'int',
  })
  ordenParticipacion: number

  @Column({
    name: 'ciclo',
    type: 'int',
    default: 1,
  })
  ciclo: number

  @Column({
    name: 'estado_bandeja',
    type: 'varchar',
    length: 50,
    nullable: true,
    default: null,
  })
  estadoBandeja: EstadoDocumentoBandeja | null

  @ManyToOne(
    () => SolicitudSalida,
    (solicitudSalida) => solicitudSalida.flujo,
    {
      onDelete: 'CASCADE',
    }
  )
  @JoinColumn({
    name: 'id_solicitud_salida',
    referencedColumnName: 'id',
  })
  solicitudSalida: SolicitudSalida

  @ManyToOne(() => Cas, (cas) => cas.flujo, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({
    name: 'id_cas',
    referencedColumnName: 'id',
  })
  cas: Cas

  @ManyToOne(() => UsuarioRol, (usuarioRol) => usuarioRol.flujo, {
    nullable: true,
  })
  @JoinColumn({
    name: 'id_usuario_rol',
    referencedColumnName: 'id',
  })
  usuarioRol: UsuarioRol

  @ManyToOne(() => Rol, (rol) => rol.flujo, {
    nullable: true,
  })
  @JoinColumn({
    name: 'id_rol',
    referencedColumnName: 'id',
  })
  rol: Rol

  @OneToMany(() => EventoFlujo, (eventoFlujo) => eventoFlujo.flujo)
  eventoFlujo: EventoFlujo[]

  @Column({
    name: 'id_asignacion_puesto',
    type: 'bigint',
    nullable: true,
  })
  idAsignacionPuesto: string

  @ManyToOne(
    () => AsignacionPuesto,
    (asignacionPusto) => asignacionPusto.flujo,
    {
      nullable: true,
    }
  )
  @JoinColumn({
    name: 'id_asignacion_puesto',
    referencedColumnName: 'id',
  })
  asignacionPuesto: AsignacionPuesto

  @Column({
    name: 'id_asignacion_puesto_eventual',
    type: 'bigint',
    nullable: true,
  })
  idAsignacionPuestoEventual: string

  @ManyToOne(
    () => AsignacionPuestoEventual,
    (asignacionPuestoEventual) => asignacionPuestoEventual.flujo,
    {
      nullable: true,
    }
  )
  @JoinColumn({
    name: 'id_asignacion_puesto_eventual',
    referencedColumnName: 'id',
  })
  asignacionPuestoEventual: AsignacionPuesto

  constructor(data?: Partial<Flujo>) {
    super(data)
  }

  @BeforeInsert()
  insertarEstado() {
    this.estado = this.estado || FlujoEstado.REGISTRADO
  }
}
