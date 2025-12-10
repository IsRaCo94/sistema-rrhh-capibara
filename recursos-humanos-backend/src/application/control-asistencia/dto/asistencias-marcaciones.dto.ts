import dayjs from 'dayjs'
import { TipoPeriodoDto } from './asistencias-observaciones.dto'
import { Asistencia } from '../entity/asistencia.entity'
import { Feriados } from '../entity/feriados.entity'
import { Horario } from '../entity/horario.entity'
import { SolicitudSalida } from '../../solicitud-salida/entities/solicitud-salida.entity'
import { Usuario } from '../../../core/usuario/entity/usuario.entity'
import { ApiProperty } from '@nestjs/swagger'
import {
  IsArray,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator'
import { Type } from 'class-transformer'
import { SolicitudesSalida } from './asistencia.dto'

export class TipoObtenerDatosHorarioDto {
  @ApiProperty()
  @IsNotEmpty()
  @Type(() => dayjs.Dayjs)
  horaMinimaDia: dayjs.Dayjs

  @ApiProperty()
  @IsNotEmpty()
  horaSalidaMaximaXPeriodo: dayjs.Dayjs[]

  @ApiProperty()
  @IsNotEmpty()
  horaSalidaMinimaXPeriodo: dayjs.Dayjs[]

  @ApiProperty()
  @IsNotEmpty()
  horaEntradaMaximaXPeriodo: dayjs.Dayjs[]

  @ApiProperty()
  @IsNotEmpty()
  horaEntradaMinimaXPeriodo: dayjs.Dayjs[]

  @ApiProperty()
  @IsNotEmpty()
  horaMaximaDia: string | dayjs.Dayjs
}

export class TipoProcesarMarcacionesDto {
  asistencia: Asistencia

  @ApiProperty()
  @IsOptional()
  @Type(() => Feriados)
  existeFeriado: Feriados | null
  marcadosObtenidos: string[]
  fechaActual: dayjs.Dayjs
  fechaYYYYMMDD: string

  @ApiProperty()
  @IsNotEmpty()
  @Type(() => TipoObtenerDatosHorarioDto)
  horasPeriodos: TipoObtenerDatosHorarioDto

  @ApiProperty()
  @IsNotEmpty()
  @Type(() => TipoPeriodoDto)
  horasPrimerPeriodo: TipoPeriodoDto

  @ApiProperty()
  @IsNotEmpty()
  @Type(() => TipoPeriodoDto)
  horasSegundoPeriodo: TipoPeriodoDto

  @ApiProperty()
  @IsNotEmpty()
  @Type(() => dayjs.Dayjs)
  entradaMinimaPrimerPeriodo: dayjs.Dayjs | null

  @ApiProperty()
  @IsNotEmpty()
  @Type(() => dayjs.Dayjs)
  salidaMaximaPrimerPeriodo: dayjs.Dayjs | null

  @ApiProperty()
  @IsNotEmpty()
  salidaMaximaUltimoPeriodo: dayjs.Dayjs | string | null

  @ApiProperty()
  @IsNotEmpty()
  entradaMaximaPrimerPeriodo: dayjs.Dayjs | string | null

  @ApiProperty()
  @IsNotEmpty()
  entradaMaximaSegundoPeriodo: dayjs.Dayjs | string | null

  horario: Horario

  solicitudesDeSalida: SolicitudSalida[]
}
export class TipoProcesarMarcacionesRespuestaDto {
  @ApiProperty()
  @IsString()
  @IsOptional()
  entradaPrimerPeriodo: string | null

  @ApiProperty()
  @IsString()
  @IsOptional()
  salidaPrimerPeriodo: string | null

  @ApiProperty()
  @IsString()
  @IsOptional()
  entradaSegundoPeriodo: string | null

  @ApiProperty()
  @IsString()
  @IsOptional()
  salidaSegundoPeriodo: string | null

  @ApiProperty()
  @IsString()
  @IsOptional()
  observacionEntradaPrimerPeriodo: string | null

  @ApiProperty()
  @IsString()
  @IsOptional()
  observacionSalidaPrimerPeriodo: string | null

  @ApiProperty()
  @IsString()
  @IsOptional()
  observacionEntradaSegundoPeriodo: string | null

  @ApiProperty()
  @IsString()
  @IsOptional()
  observacionSalidaSegundoPeriodo: string | null

  @ApiProperty()
  @IsNumber()
  cantidadMinutosAtrasoPrimerPeriodo: number

  @ApiProperty()
  @IsNumber()
  cantidadMinutosAtrasoSegundoPeriodo: number

  @ApiProperty()
  @IsNumber()
  mereceRefrigerio: boolean

  @ApiProperty()
  @IsArray()
  solicitudesSalida: SolicitudesSalida[]
}

export class TipoAsistenciaDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  id: string

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  fecha: string

  @ApiProperty()
  @IsString()
  @IsOptional()
  color: string

  @ApiProperty()
  @IsString()
  @IsOptional()
  entradaPrimerPeriodo: string | null

  @ApiProperty()
  @IsString()
  @IsOptional()
  salidaPrimerPeriodo: string | null

  @ApiProperty()
  @IsString()
  @IsOptional()
  entradaSegundoPeriodo: string | null

  @ApiProperty()
  @IsString()
  @IsOptional()
  salidaSegundoPeriodo: string | null

  @ApiProperty()
  @IsString()
  @IsOptional()
  observacionEntradaPrimerPeriodo: string | null

  @ApiProperty()
  @IsString()
  @IsOptional()
  observacionSalidaPrimerPeriodo: string | null

  @ApiProperty()
  @IsString()
  @IsOptional()
  observacionEntradaSegundoPeriodo: string | null

  @ApiProperty()
  @IsString()
  @IsOptional()
  observacionSalidaSegundoPeriodo: string | null

  @ApiProperty()
  @IsNumber()
  @IsOptional()
  minutosDeAtrasoPrimerPeriodo: number | null

  @ApiProperty()
  @IsNumber()
  @IsOptional()
  minutosDeAtrasoSegundoPeriodo: number | null

  @ApiProperty()
  @IsNumber()
  @IsOptional()
  minutosSalidaTempranaPrimerPeriodo: number | null

  @ApiProperty()
  @IsNumber()
  @IsOptional()
  minutosSalidaTempranaSegundoPeriodo: number | null

  @ApiProperty()
  @IsString()
  @IsOptional()
  observacionSanciones: string | null

  @ApiProperty()
  @IsString()
  @IsOptional()
  dia: string | null

  @ApiProperty()
  @IsNumber()
  totalAtrasos: number

  horario: Horario

  usuario: Partial<Usuario>
}

export class PeriodoDto {
  minimo: string
  maximo: string
  hora: string
}

export class PseudoPeriodoDto {
  entrada: PeriodoDto
  salida: PeriodoDto
}
export class PseudoHorarioDto {
  [clave: number]: PseudoPeriodoDto
}

export class MarcacionesDto {
  [clave: number]: string[]
}

export class MarcacionDto {
  [clave: number]: string
}
