import {
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common'
import { PuestoRepository } from '../repository'
import { ActualizarPuestoDto, CrearPuestoDto } from '../dto/crear-puesto.dto'
import { FiltrosPuestoDto } from '../dto/filtro-puesto.dto'
import { BaseService } from '../../../../common/base'
import { Messages } from '../../../../common/constants/response-messages'
import { PuestoEstado } from '../constant'
import { Puesto } from '../entity'
import { UnidadOrganizacional } from '../../unidad-organizacional/entity'
import { EscalaSalarial } from '../../escala-salarial/entity'
import { EscalaSalarialService } from '../../escala-salarial/service/escala-salarial.service'
import { Status } from '../../../../common/constants'

export type ListaPuesto = {
  id: string
  nombre: string
  unidadOrganizacional: UnidadOrganizacional
  escalaSalarial: EscalaSalarial
  estado: string
}

@Injectable()
export class PuestoService extends BaseService {
  constructor(
    @Inject(PuestoRepository)
    private puestoRepositorio: PuestoRepository,
    private escalaSalarialService: EscalaSalarialService
  ) {
    super()
  }

  async crearPuesto(
    nuevoPuesto: CrearPuestoDto,
    idGestion: string,
    idUnidadOrganizacional: string,
    usuarioAuditoria: string
  ) {
    await this.validarCrearActualizarPuesto(
      nuevoPuesto,
      idGestion,
      idUnidadOrganizacional
    )

    return await this.puestoRepositorio.crear(
      nuevoPuesto,
      idUnidadOrganizacional,
      usuarioAuditoria
    )
  }

  async listar(
    idGestion: string,
    idUnidadOrganizacional: string,
    paginacionQueryDto: FiltrosPuestoDto
  ) {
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
        estado: puesto.estado,
      } as ListaPuesto
    })
    const result: [ListaPuesto[], number] = [respuesta, puestoLista[1]]
    return result
  }

  async listarExterno() {
    const puestoLista = await this.puestoRepositorio.listarConsumible()
    const respuesta = puestoLista[0].map((item: Puesto) => {
      return {
        id: item.id,
        nombre: item.nombre,
        unidadOrganizacional: item.unidadOrganizacional,
        escalaSalarial: item.escalaSalarial,
        estado: item.estado,
      } as ListaPuesto
    })
    const result: [ListaPuesto[], number] = [respuesta, puestoLista[1]]
    return result
  }

  async actualizarPuesto(
    idPuesto: string,
    idGestion: string,
    idUnidadOrganizacional: string,
    actualizarPuesto: ActualizarPuestoDto,
    usuarioAuditoria: string
  ) {
    await this.validarCrearActualizarPuesto(
      actualizarPuesto,
      idGestion,
      idUnidadOrganizacional
    )

    return await this.puestoRepositorio.actualizar(
      idPuesto,
      actualizarPuesto,
      usuarioAuditoria
    )
  }

  async cambiarEstado(
    idPuesto: string,
    idGestion: string,
    idUnidadOrganizacional: string,
    usuarioAuditoria: string
  ) {
    const estado = await this.validarCambioEstado(
      idPuesto,
      idGestion,
      idUnidadOrganizacional
    )

    return await this.puestoRepositorio.actualizarEstado(
      idPuesto,
      {
        estado:
          estado === PuestoEstado.ACTIVO
            ? PuestoEstado.INACTIVO
            : PuestoEstado.ACTIVO,
      },
      usuarioAuditoria
    )
  }

  private async validarCrearActualizarPuesto(
    puestoDatos: CrearPuestoDto | ActualizarPuestoDto,
    idGestion: string,
    idUnidadOrganizacional: string
  ) {
    const escalaSalarialInactiva =
      await this.escalaSalarialService.buscarPorEstado(
        puestoDatos.idEscalaSalarial,
        Status.INACTIVE
      )

    if (escalaSalarialInactiva) {
      throw new ConflictException(Messages.ESCALA_SALARIAL_INACTIVE)
    }

    const puestoRepetido =
      await this.puestoRepositorio.buscarNombrePorIdGestionIdUnidad(
        puestoDatos.nombre,
        idGestion,
        idUnidadOrganizacional
      )
    if (puestoRepetido) {
      throw new ConflictException(Messages.PUESTO_ALREADY_NAME_EXISTS)
    }
    const puestos =
      await this.puestoRepositorio.obtenerPuestosPorIdEscalaSalarialIdGestionIdUnidad(
        puestoDatos.idEscalaSalarial,
        idGestion,
        idUnidadOrganizacional
      )

    if (puestos.length > 0) {
      const frecuencia = puestos[0].escalaSalarial.frecuencia
      const cantidadPuestos = puestos.length

      if (cantidadPuestos >= frecuencia) {
        throw new ConflictException(Messages.PUESTO_FRECUENCY_LIMIT)
      }
    }
  }

  private async validarCambioEstado(
    idPuesto: string,
    idGestion: string,
    idUnidadOrganizacional: string
  ) {
    const puesto = await this.puestoRepositorio.buscarPorIdIdUnidad(
      idPuesto,
      idGestion,
      idUnidadOrganizacional
    )
    if (!puesto) {
      throw new NotFoundException(Messages.PUESTO_NOT_FOUND)
    }

    if (puesto.estado === PuestoEstado.ACTIVO) {
      const puestosActivos = await this.puestoRepositorio.contarPuestosActivos()
      if (puestosActivos <= 1) {
        throw new ConflictException(Messages.PUESTO_CANNOT_INACTIVATE)
      }
    }

    return puesto.estado
  }
}
