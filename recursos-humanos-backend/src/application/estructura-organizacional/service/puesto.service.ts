import { Inject, Injectable } from '@nestjs/common'
import { BaseService } from '../../../common/base/base-service'
import { AsignacionPuestoRepository } from '../repository/asignacion-puesto.repository'
import { PuestoRepository } from '../repository/puesto.repository'
import {
  FiltroPuestoVistaOrganigrama,
  FiltrosPuestoDto,
} from '../dto/filtro-puesto.dto'
import {
  AsignacionPuesto,
  EscalaSalarial,
  Puesto,
  UnidadOrganizacional,
} from '../entity'
import { DocumentoService } from '../../../application/solicitud-salida/service/documento.service'
import { TipoAsignacionPuesto } from '../../../common/constants'
import path from 'path'
import fs from 'fs'
import { UnidadOrganizacionalRepository } from '../repository/unidad-organizacional.repository'
import {
  bodyGenerarReporteEstructuraOrganizacionalDto,
  cuerpoGenerarReporteSaldoVacacionesDto,
} from '../../../application/reportes/dto/filtro-reportes.dto'
import { EntityManager } from 'typeorm'
import { GestionRepository } from '../repository/gestion.repository'

export type ListaPuesto = {
  id: string
  nombre: string
  unidadOrganizacional: UnidadOrganizacional
  escalaSalarial: EscalaSalarial
  asignacion: AsignacionPuesto[] | TipoAsignacionPuesto
  estado: string
}

@Injectable()
export class PuestoService extends BaseService {
  constructor(
    @Inject(PuestoRepository)
    private puestoRepositorio: PuestoRepository,
    @Inject(AsignacionPuestoRepository)
    private asignacionPuestoRepository: AsignacionPuestoRepository,
    @Inject(DocumentoService)
    private documentoService: DocumentoService,
    @Inject(UnidadOrganizacionalRepository)
    private unidadOrganizacionalRepository: UnidadOrganizacionalRepository,
    @Inject(GestionRepository)
    private gestionRepositorio: GestionRepository
  ) {
    super()
  }
  async listar(
    idGestion: string,
    idUnidadOrganizacional: string,
    paginacionQueryDto: FiltrosPuestoDto
  ) {
    const gestionObtenidaPorId = await this.gestionRepositorio.obtenerPorId(
      idGestion
    )
    let estadoGestion
    if (gestionObtenidaPorId) {
      estadoGestion = gestionObtenidaPorId.estado
    }
    const puestoLista = await this.puestoRepositorio.listar(
      idGestion,
      idUnidadOrganizacional,
      paginacionQueryDto
    )
    const respuesta = puestoLista[0].map((puesto: Puesto) => {
      return {
        id: puesto.id,
        nombre: puesto.nombre,
        unidadOrganizacional: puesto.unidadOrganizacional,
        escalaSalarial: puesto.escalaSalarial,
        asignacion:
          puesto.asignacionesPuestos?.length === 0
            ? TipoAsignacionPuesto.ACEFALO
            : puesto.asignacionesPuestos?.map((asignacionPuesto) => {
                return this._darFormatoAsignacionPuesto(asignacionPuesto)
              }),
        estado: puesto.estado,
        estadoGestion,
      } as ListaPuesto
    })

    const result: [ListaPuesto[], number] = [respuesta, puestoLista[1]]
    return result
  }

  async listarPorFiltroVistaOrganigrama(
    idGestion: string,
    filtroQueryDto: FiltroPuestoVistaOrganigrama
  ) {
    const unidadOrganizacionalDependencias: string[] = []
    if (filtroQueryDto.idUnidadOrganizacional) {
      unidadOrganizacionalDependencias.push(
        filtroQueryDto.idUnidadOrganizacional
      )
      const obtenerDependaciasDeLaUnidad =
        await this.unidadOrganizacionalRepository.obtenerDependencias(
          filtroQueryDto.idUnidadOrganizacional
        )
      obtenerDependaciasDeLaUnidad.map((unidadOrganizacionalDependiente) => {
        unidadOrganizacionalDependencias.push(
          unidadOrganizacionalDependiente.id
        )
      })
      filtroQueryDto.idsUnidadesOrganizacionalesDependientes =
        unidadOrganizacionalDependencias
    }
    const [puestos, total] =
      await this.puestoRepositorio.listarPorFiltroVistaOrganigrama(
        idGestion,
        filtroQueryDto
      )

    const respuesta = puestos.map((puesto: Puesto) => {
      return {
        id: puesto.id,
        nombre: puesto.nombre,
        unidadOrganizacional: puesto.unidadOrganizacional,
        escalaSalarial: puesto.escalaSalarial,
        asignacion:
          puesto.asignacionesPuestos?.length === 0
            ? TipoAsignacionPuesto.ACEFALO
            : puesto.asignacionesPuestos?.map((asignacionPuesto) => {
                return this._darFormatoAsignacionPuesto(asignacionPuesto)
              }),
        estado: puesto.estado,
      } as ListaPuesto
    })

    const result: [ListaPuesto[], number] = [respuesta, total]
    return result
  }

  private _darFormatoAsignacionPuesto(asignacionesPuestos: AsignacionPuesto) {
    const asignacion = asignacionesPuestos
    let fotoFuncionario = ''
    const usuario = asignacion.usuario
    const persona = usuario.persona
    const fotografia = usuario.fotografia

    if (fotografia.length > 0) {
      const ruta = path.join(
        process.env.STORAGE_NFS_FOTOS_PATH ?? '',
        fotografia[0].nombre
      )
      try {
        const fileBuffer = fs.readFileSync(ruta)

        fotoFuncionario = fileBuffer.toString('base64')
      } catch (error) {
        this.logger.error(
          `Ocurrió un error obteniendo la foto de perfil de usuario (idUsuario: ${usuario?.id}): ${error}`
        )
      }
    }
    return {
      id: asignacion.id,
      nroItem: asignacion.nroItem,
      tipoAsignacion: asignacion.tipoAsignacion,
      asignacion: asignacion.asignacion,
      estado: asignacion.estado,
      fechaInicio: asignacion.fechaInicio,
      fechaFin: asignacion.fechaFin,
      rol: asignacion.usuarioRol?.rol,
      idAsignacionOriginal: asignacion.idAsignacionOriginal,
      funcionario: {
        idUsuario: usuario.id,
        idPersona: persona.id,
        nombres: persona.nombres,
        primerApellido: persona.primerApellido,
        segundoApellido: persona.segundoApellido,
        nroDocumento: persona.nroDocumento,
        telefono: persona.telefono,
        correo: usuario.correoElectronicoInstitucional,
        foto: fotoFuncionario,
      },
      unidadOrganizacionalComision: asignacion.unidadOrganizacional,
    }
  }

  async obtenerPuestosReporteEstructuraOrganizacional(
    datosFiltro: bodyGenerarReporteEstructuraOrganizacionalDto,
    transaccion?: EntityManager
  ) {
    return await this.puestoRepositorio.listarReporteEstructuraOganizacional(
      datosFiltro,
      transaccion
    )
  }

  async obtenerSaldosVacionesConPuestos(
    datosFiltro: cuerpoGenerarReporteSaldoVacacionesDto,
    transaccion?: EntityManager
  ) {
    const resultado = await this.puestoRepositorio.listaReporteSaldoVacaciones(
      datosFiltro,
      transaccion
    )
    return resultado
  }
}
