import { Inject, Injectable, PreconditionFailedException } from '@nestjs/common'
import { BaseService } from '../../../common/base/base-service'
import { PuestoEventualRepository } from '../repository/puesto-eventual.repository'
import { FiltroPuestoEventual } from '../dto/flitro-puesto-eventual.dto'
import { GestionEstado, PuestoEventual } from '../entity'
import { TipoAsignacionPuesto } from '../../../common/constants'
import { CrearPuestoEventualDto } from '../dto/puesto-eventual.dto'
import { GestionService } from './gestion.service'
import { DocumentoService } from '../../../application/solicitud-salida/service/documento.service'

@Injectable()
export class PuestoEventualService extends BaseService {
  constructor(
    @Inject(PuestoEventualRepository)
    private puestoEventualRepositorio: PuestoEventualRepository,
    @Inject(GestionService)
    private gestionServicio: GestionService,
    private documentoService: DocumentoService
  ) {
    super()
  }

  async listarPorIdGestion(
    idGestion: string,
    paginacionQueryDto: FiltroPuestoEventual
  ) {
    const result = await this.puestoEventualRepositorio.listarPorIdGestion(
      idGestion,
      paginacionQueryDto
    )

    const response = await Promise.all(
      result[0].map(async (puestoEventual: PuestoEventual) => {
        let foto: string | undefined = ''

        if (
          puestoEventual.asignacionPuestoEventual[0]?.usuario?.fotografia?.[0]
        ) {
          try {
            foto = await this.documentoService.obtenerPorNombreBase64(
              puestoEventual.asignacionPuestoEventual[0].usuario.fotografia[0]
                .nombre,
              process.env.STORAGE_NFS_FOTOS_PATH ?? ''
            )
          } catch (error) {
            this.logger.error(
              `Ocurrió un error obteniendo la fotografía de ${puestoEventual.nombre}: ${error}`
            )
            foto = ''
          }
        }

        return {
          id: puestoEventual.id,
          nombre: puestoEventual.nombre,
          tipoPuesto: puestoEventual.tipoPuesto,
          unidadOrganizacional: puestoEventual.unidadOrganizacional,
          escalaSalarial: puestoEventual.escalaSalarial,
          asignacionPuestoEventual:
            puestoEventual.asignacionPuestoEventual.length > 0
              ? {
                  idAsignacionPuestoEventual:
                    puestoEventual.asignacionPuestoEventual[0].id,
                  idUsuario:
                    puestoEventual.asignacionPuestoEventual[0].usuario.id,
                  nombres:
                    puestoEventual.asignacionPuestoEventual[0].usuario.persona
                      .nombres,
                  primerApellido:
                    puestoEventual.asignacionPuestoEventual[0].usuario.persona
                      .primerApellido,
                  segundoApellido:
                    puestoEventual.asignacionPuestoEventual[0].usuario.persona
                      .segundoApellido,
                }
              : TipoAsignacionPuesto.ACEFALO,
          nombre_fotografía:
            puestoEventual?.asignacionPuestoEventual?.[0]?.usuario
              ?.fotografia?.[0]?.nombre ?? '',
          nombrePublico_fotografía:
            puestoEventual?.asignacionPuestoEventual?.[0]?.usuario
              ?.fotografia?.[0]?.nombrePublico ?? '',
          foto,
        }
      })
    )

    return [response, result[1]]
  }

  async crearPuestoEventual(
    idGestion: string,
    crearPuestoEventualDto: CrearPuestoEventualDto,
    usuarioAuditoria: string
  ) {
    const gestion = await this.gestionServicio.obtenerGestionPorId(idGestion)

    if (!gestion) {
      throw new PreconditionFailedException('No se encontró la gestión')
    }

    if (gestion.estado !== GestionEstado.ACTIVO) {
      throw new PreconditionFailedException('La gestión no está activa')
    }

    const { cantidad } = crearPuestoEventualDto
    const puestosEventuales: CrearPuestoEventualDto[] = []

    for (let i = 0; i < cantidad; i++) {
      puestosEventuales.push(crearPuestoEventualDto)
    }

    return this.puestoEventualRepositorio.insertar(
      puestosEventuales,
      usuarioAuditoria
    )
  }
}
