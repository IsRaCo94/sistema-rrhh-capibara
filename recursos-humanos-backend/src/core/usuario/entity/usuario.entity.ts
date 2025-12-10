import dotenv from 'dotenv'
import {
  BeforeInsert,
  Check,
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm'
import { Asistencia } from '../../../application/control-asistencia/entity/asistencia.entity'
import { AsignacionHorario } from '../../../application/control-asistencia/entity/asignacion-horario.entity'
import { Status } from '../../../common/constants'
import { AuditoriaEntity } from '../../../common/entity/auditoria.entity'
import { UtilService } from '../../../common/lib/util.service'
import { UsuarioRol } from '../../authorization/entity/usuario-rol.entity'
import { Persona } from './persona.entity'
import { AsignacionPuesto } from '../../../application/estructura-organizacional/entity/asignacion-puesto.entity'
import { Departamento } from '../../../application/ubicaciones/entity/departamento.entity'
import { Documento } from '../../../application/solicitud-salida/entities/documento.entity'
import { UsuarioSolicitudSalida } from '../../../application/solicitud-salida/entities/usuario-solicitud-salida.entity'
import { AsignacionPuestoEventual } from '../../../application/estructura-organizacional/entity'
import { Huella } from './huella.entity'
import { BiometricoUsuario } from './biometrico-usuario.entity'
import { Saldos } from '../../../application/solicitud-salida/entities/saldo.entity'

dotenv.config()

export const UsuarioEstado = {
  ACTIVE: Status.ACTIVE,
  INACTIVE: Status.INACTIVE,
  CREATE: Status.CREATE,
  PENDING: Status.PENDING,
  NEW_USER: Status.NEW_USER,
}

@Check(UtilService.buildStatusCheck(UsuarioEstado))
@Entity({ name: 'usuarios', schema: process.env.DB_SCHEMA_USUARIOS })
export class Usuario extends AuditoriaEntity {
  @PrimaryGeneratedColumn({ type: 'bigint', name: 'id' })
  id: string

  @Column({ name: 'nombre_usuario', length: 50, type: 'varchar', unique: true })
  nombreUsuario: string

  @Column({ length: 255, type: 'varchar' })
  contrasena: string

  @Column({ name: 'ciudadania_digital', type: 'boolean', default: false })
  ciudadaniaDigital: boolean

  @Column({
    name: 'correo_electronico_institucional',
    type: 'varchar',
    unique: true,
    nullable: true,
  })
  correoElectronicoInstitucional: string

  @Column({
    type: 'integer',
    default: 0,
  })
  intentos: number

  @Index()
  @Column({
    name: 'codigo_desbloqueo',
    length: 100,
    nullable: true,
    type: 'varchar',
  })
  codigoDesbloqueo?: string | null

  @Index()
  @Column({
    name: 'codigo_recuperacion',
    length: 100,
    nullable: true,
    type: 'varchar',
  })
  codigoRecuperacion?: string | null

  @Index()
  @Column({
    name: 'codigo_transaccion',
    length: 100,
    nullable: true,
    type: 'varchar',
  })
  codigoTransaccion?: string | null

  @Index()
  @Column({
    name: 'codigo_activacion',
    length: 100,
    nullable: true,
    type: 'varchar',
  })
  codigoActivacion?: string | null

  @Column({
    name: 'fecha_bloqueo',
    type: 'timestamp without time zone',
    nullable: true,
  })
  fechaBloqueo?: Date | null

  @Column({
    name: 'id_departamento',
    type: 'bigint',
    nullable: false,
  })
  idDepartamento: string

  @Column({
    name: 'id_persona',
    type: 'bigint',
    nullable: false,
  })
  idPersona: string

  @OneToMany(() => UsuarioRol, (usuarioRol) => usuarioRol.usuario)
  usuarioRol: UsuarioRol[]

  @OneToMany(() => Huella, (huella) => huella.usuario)
  huellas: Huella[]

  @OneToMany(() => BiometricoUsuario, (biometrico) => biometrico.usuarios)
  biometricos: BiometricoUsuario[]

  constructor(data?: Partial<Usuario>) {
    super(data)
  }

  @ManyToOne(() => Departamento, (departamento) => departamento.usuarios, {
    nullable: false,
    onDelete: 'SET NULL',
  })
  @JoinColumn({
    name: 'id_departamento',
    referencedColumnName: 'id',
  })
  departamento: Departamento

  @ManyToOne(() => Persona, (persona) => persona.usuarios, {
    nullable: false,
    onDelete: 'SET NULL',
  })
  @JoinColumn({
    name: 'id_persona',
    referencedColumnName: 'id',
  })
  persona: Persona

  @OneToMany(() => Asistencia, (asistencia) => asistencia.usuario, {
    nullable: true,
  })
  asistencia: Asistencia[]

  @OneToMany(
    () => AsignacionHorario,
    (asignacionHorario) => asignacionHorario.usuario
  )
  asignacionesHorarios: AsignacionHorario[]

  @OneToMany(
    () => AsignacionPuesto,
    (asignacionPuesto) => asignacionPuesto.usuario
  )
  asignacionPuesto?: AsignacionPuesto[]

  @OneToMany(
    () => AsignacionPuestoEventual,
    (asignacionPuestoEventual) => asignacionPuestoEventual.usuario
  )
  asignacionPuestoEventual: AsignacionPuestoEventual[]

  @OneToMany(
    () => UsuarioSolicitudSalida,
    (usuarioSolicitudSalida) => usuarioSolicitudSalida.usuario
  )
  usuarioSolicitudSalida: UsuarioSolicitudSalida[]

  @OneToMany(() => Documento, (documento) => documento.usuario, {
    nullable: true,
    onDelete: 'SET NULL',
    cascade: true,
  })
  fotografia: Documento[]

  @OneToMany(() => Saldos, (saldos) => saldos.usuario)
  saldos: Saldos[]

  @BeforeInsert()
  insertarEstado() {
    this.estado = this.estado || UsuarioEstado.ACTIVE
  }
}
