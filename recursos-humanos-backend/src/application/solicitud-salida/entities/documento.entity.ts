import { UtilService } from '../../../common/lib/util.service'
import {
  BeforeInsert,
  Check,
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToOne,
  PrimaryGeneratedColumn,
} from 'typeorm'
import { AuditoriaEntity } from '../../../common/entity/auditoria.entity'
import dotenv from 'dotenv'
import { EstadoDocumentos } from '../../../common/constants'
import { SolicitudSalida } from './solicitud-salida.entity'
import { Usuario } from '../../../core/usuario/entity/usuario.entity'
import { EstudiosAcademicos } from '../../ficha-personal/entities/estudios-academicos.entity'
import { ExperienciaLaboral } from '../../ficha-personal/entities/experiencia-laboral.entity'
import { FechaCorte } from '../../control-asistencia/entity/fecha-corte.entity'
import { ApiProperty } from '@nestjs/swagger'
import { IsNotEmpty } from 'class-validator'
import { Cas } from '../../../application/ficha-personal/entities/cas.entity'
import { DatoLaboral } from '../../../application/ficha-personal/entities/dato-laboral.entity'
import { Gestion } from '../../../application/estructura-organizacional/entity'
import { Entidad } from '../../../application/estructura-organizacional/entity'
import {
  AreasDto,
  UnidadesDto,
} from 'src/application/estructura-organizacional/dto/unidad-organizacional.dto'

dotenv.config()

export const DocumentoEstado = {
  ACTIVO: EstadoDocumentos.ACTIVO,
  INACTIVO: EstadoDocumentos.INACTIVO,
  CREADO: EstadoDocumentos.CREADO,
  CERRADO: EstadoDocumentos.CERRADO,
  APROBADO_CD: EstadoDocumentos.APROBADO_CD,
  SOLICITADO: EstadoDocumentos.SOLICITADO,
  GUARDADO: EstadoDocumentos.GUARDADO,
}

export class MetadatosDocumentoDto {
  @IsNotEmpty()
  fechaInicial: string

  @IsNotEmpty()
  fechaFinal: string

  periodo?: string
  usuario?: string
  unidadOrganizacional?: string
  tipoFuncionario?: string
  funcionarios?: string
  gestiones?: string[]
  unidades?: UnidadesDto[]
  areas?: AreasDto[]
}

@Check(UtilService.buildStatusCheck(DocumentoEstado))
@Entity('documentos', { schema: process.env.DB_SCHEMA_DOCUMENTOS })
export class Documento extends AuditoriaEntity {
  @PrimaryGeneratedColumn({
    type: 'bigint',
    comment: 'Identificador de la tabla',
  })
  id: string

  @Column({ comment: 'Nombre del documento' })
  nombre: string

  @Column({ name: 'nombre_publico', comment: 'Nombre publico del documento' })
  nombrePublico: string

  @Column({ name: 'tipo', comment: 'Tipo de documento' })
  tipo: string

  @ApiProperty({ description: 'Metadatos del documento' })
  @Column({
    type: 'jsonb',
    nullable: true,
  })
  metadatos: MetadatosDocumentoDto

  @Column({
    name: 'aprobado_ciudadania_digital',
    type: 'boolean',
    default: false,
  })
  aprobadoCiudadaniaDigital: boolean

  @Column({ nullable: true })
  hash: string

  @Column({
    name: 'request_uuid',
    nullable: true,
  })
  requestUuid: string

  @Column({
    name: 'transaction_code',
    nullable: true,
  })
  transactionCode: string

  @Column({
    name: 'uuid_blockchain',
    nullable: true,
  })
  uuidBlockchain: string

  @Column({
    name: 'id_solicitud_salida',
    nullable: true,
    comment: 'Identificador de la solicitud de salida',
  })
  idSolicitudSalida: string

  @Column({
    name: 'id_informe_viaje',
    nullable: true,
    comment: 'Identificador del informe de viaje',
  })
  idInformeViaje: string

  @Column({
    name: 'id_usuario',
    nullable: true,
    comment: 'Identificador de usuario',
  })
  idUsuario: string

  @Column({
    name: 'id_estudio_academico',
    nullable: true,
    comment: 'Identificador de estudio academico',
  })
  idEstudioAcademico: string

  @Column({
    name: 'id_experiencia_laboral',
    nullable: true,
    comment: 'Identificador de experiencia laboral',
  })
  idExperienciaLaboral: string

  @Column({
    name: 'id_cas',
    nullable: true,
    comment: 'Identificador de cas',
  })
  idCas: string

  @Column({
    name: 'id_dato_laboral',
    nullable: true,
    comment: 'Identificador de Dato Laboral',
  })
  idDatoLaboral: string

  @Column({
    name: 'id_fecha_corte',
    nullable: true,
    comment: 'Identificador de fecha corte',
  })
  idFechaCorte: string

  @Column({
    name: 'id_gestion',
    nullable: true,
    comment: 'Identificador de gestion',
  })
  idGestion: string

  @Column({
    name: 'tipo_reporte',
    nullable: true,
    comment: 'Tipo de reporte generado (item, consultoria u otro)',
  })
  tipoReporte: string

  @Column({
    name: 'id_entidad',
    nullable: true,
    comment: 'Identificador de la solicitud de salida',
  })
  idEntidad: string

  @OneToOne(() => Entidad, (entidad) => entidad.documento)
  @JoinColumn({
    name: 'id_entidad',
    referencedColumnName: 'id',
  })
  entidad: Entidad

  @ManyToOne(
    () => SolicitudSalida,
    (solicitudSalida) => solicitudSalida.documentos,
    {
      onDelete: 'CASCADE',
    }
  )
  @JoinColumn({
    name: 'id_solicitud_salida',
    referencedColumnName: 'id',
  })
  solicitudSalida: SolicitudSalida

  @ManyToOne(() => Usuario, (usuario) => usuario.fotografia)
  @JoinColumn({
    name: 'id_usuario',
    referencedColumnName: 'id',
  })
  usuario: Usuario

  @ManyToOne(
    () => EstudiosAcademicos,
    (estudioAcademico) => estudioAcademico.documento
  )
  @JoinColumn({
    name: 'id_estudio_academico',
    referencedColumnName: 'id',
  })
  estudioAcademico: EstudiosAcademicos

  @ManyToOne(
    () => ExperienciaLaboral,
    (experienciaLaboral) => experienciaLaboral.documento
  )
  @JoinColumn({
    name: 'id_experiencia_laboral',
    referencedColumnName: 'id',
  })
  experienciaLaboral: ExperienciaLaboral

  @ManyToOne(() => Cas, (cas) => cas.documento)
  @JoinColumn({
    name: 'id_cas',
    referencedColumnName: 'id',
  })
  cas: Cas

  @ManyToOne(() => DatoLaboral, (datoLaboral) => datoLaboral.documentos)
  @JoinColumn({
    name: 'id_dato_laboral',
    referencedColumnName: 'id',
  })
  datoLaboral: DatoLaboral

  @ManyToOne(() => FechaCorte, (fechaCorte) => fechaCorte.documento)
  @JoinColumn({
    name: 'id_fecha_corte',
    referencedColumnName: 'id',
  })
  fechaCorte: FechaCorte

  @ManyToOne(() => Gestion, (gestion) => gestion.documento)
  @JoinColumn({
    name: 'id_gestion',
    referencedColumnName: 'id',
  })
  gestion: Gestion

  @BeforeInsert()
  insertarEstado() {
    this.estado = this.estado || DocumentoEstado.ACTIVO
  }

  constructor(data?: Partial<Documento>) {
    super(data)
  }
}
