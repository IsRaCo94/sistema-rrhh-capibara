import {
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common'
import { EntityManager } from 'typeorm'
import { RegionalRepository } from '../repository'
import {
  ActualizarRegionalDto,
  CrearRegionalDto,
} from '../dto/crear-regional.dto'
import { RegionalEstado } from '../constant'
import { BaseService } from 'src/common/base'
import { Messages } from 'src/common/constants/response-messages'
import { GrupoParam } from 'src/common/constants/parametro.enum'
import { TipoEntidad } from 'src/common/constants'
import { ParametroRepository } from 'src/application/parametro/repository'
import { FiltrosNivelDto } from '../../niveles/dto/filtro-nivel.dto'

@Injectable()
export class RegionalService extends BaseService {
  private cacheKeys: string[] = []
  constructor(
    @Inject(RegionalRepository)
    private regionalRepositorio: RegionalRepository,
    @Inject(ParametroRepository)
    private parametroRepositorio: ParametroRepository
  ) {
    super()
  }

  async runTransaction<T>(op: (entityManager: EntityManager) => Promise<T>) {
    return await this.regionalRepositorio.runTransaction<T>(op)
  }

  async obtenerNombreRegionalPorId(id: string) {
    const regional = await this.regionalRepositorio.buscarPorId(id)

    if (!regional) {
      throw new NotFoundException('No se encontró la regional con ese ID.')
    }

    return regional.nombre
  }

  async contarRegionalesActivas(idGestion: string): Promise<number> {
    return await this.regionalRepositorio.contarRegionalesActivas(idGestion)
  }

  async crearRegional(
    datos: CrearRegionalDto,
    idGestion: string,
    usuarioAuditoria: string,
    transaction?: EntityManager
  ) {
    //revisar esto de l a ogica de importacion
    const gestion =
      await this.regionalRepositorio.obtenerRegionalesPorIdGestion(idGestion)
    if (!gestion) {
      throw new NotFoundException(
        'No se puede adicionar mas regionales a la gestion de tipo nacional.'
      )
    }
    if (
      gestion[0].gestion.tipo === TipoEntidad.NACIONAL &&
      gestion.length >= 1
    ) {
      throw new NotFoundException(
        'No se puede adicionar mas regionales a la gestion de tipo nacional.'
      )
    }

    const regionalRepetido = await this.regionalRepositorio.buscarNombre(
      datos.nombre,
      idGestion
    )
    //Verificacion de que no exista una regional con el mismo nombre
    if (regionalRepetido) {
      throw new ConflictException('Ya existe una regional con el mismo Nombre.')
    }
    //Verificacion de que no exista una regional con el mismo color
    const codColorTemaRepetido =
      await this.regionalRepositorio.buscarPorCodColorTema(
        datos.color,
        idGestion
      )
    if (codColorTemaRepetido) {
      throw new ConflictException('Ya existe una regional con el mismo color')
    }
    //Verificacion de que no exista una regional con la misma sigla
    const regionalSiglaRepetido = await this.regionalRepositorio.buscarPorSigla(
      datos.sigla,
      idGestion
    )
    if (regionalSiglaRepetido) {
      throw new ConflictException('Ya existe una regional con la misma sigla')
    }

    /// OPERACIONES
    const op = async (transaction: EntityManager) => {
      const nuevaRegional = await this.regionalRepositorio.crear(
        datos,
        usuarioAuditoria,
        transaction
      )

      return nuevaRegional
    }

    return transaction
      ? await op(transaction)
      : await this.regionalRepositorio.runTransaction(op)
  }

  async listar(idGestion: string, paginacionQueryDto: FiltrosNivelDto) {
    const result = await this.regionalRepositorio.listar(
      idGestion,
      paginacionQueryDto
    )
    return result
  }

  async actualizarRegional(
    id: string,
    datos: ActualizarRegionalDto,
    usuarioAuditoria: string,
    transaction?: EntityManager
  ) {
    // VALIDACIONES
    const regionalExistente = await this.regionalRepositorio.buscarPorId(id)
    if (!regionalExistente) {
      throw new NotFoundException(Messages.EXCEPTION_DEFAULT)
    }

    // Verifica si existe otra regional con el nuevo nombre
    if (datos.nombre !== regionalExistente.nombre) {
      const regionalRepetida = await this.regionalRepositorio.buscarNombre(
        datos.nombre,
        regionalExistente.idGestion
      )

      if (regionalRepetida) {
        throw new ConflictException(
          'Ya existe una regional con el mismo Nombre.'
        )
      }
    }
    //Solo se verifica si la sigla es diferente a la que tenia previamente
    if (datos.sigla !== regionalExistente.sigla) {
      // Verifica si existe otra regional con la nueva sigla
      const regionalRepetida = await this.regionalRepositorio.buscarPorSigla(
        datos.sigla,
        regionalExistente.idGestion
      )

      if (regionalRepetida) {
        throw new ConflictException(
          'Ya existe una regional con la misma Sigla.'
        )
      }
    }
    //Solo se verifica si el color es diferente al que tenia previamente
    if (datos.color !== regionalExistente.color) {
      // Verifica si existe otra regional con el nuevo color
      const regionalRepetida =
        await this.regionalRepositorio.buscarPorCodColorTema(
          datos.color,
          regionalExistente.idGestion
        )

      if (regionalRepetida) {
        throw new ConflictException(
          'Ya existe una regional con el mismo Color.'
        )
      }
    }

    // OPERACIONES
    const op = async (transaction: EntityManager) => {
      // Actualiza la entidad Regional con los datos proporcionados
      await this.regionalRepositorio.actualizar(
        id,
        datos,
        usuarioAuditoria,
        transaction
      )
      return { id }
    }

    return transaction
      ? await op(transaction)
      : await this.regionalRepositorio.runTransaction(op)
  }

  async cambiarEstado(id: string, idGestion: string, usuarioAuditoria: string) {
    // VALIDACIONES
    const regional = await this.regionalRepositorio.buscarPorId(id)
    if (!regional) {
      throw new NotFoundException(Messages.EXCEPTION_DEFAULT)
    }

    await this.regionalRepositorio.actualizarEstado(
      id,
      {
        estado:
          regional.estado === RegionalEstado.ACTIVO
            ? RegionalEstado.INACTIVO
            : RegionalEstado.ACTIVO,
      },
      usuarioAuditoria
    )
  }

  async inactivarRegionalesExceptoUna(
    idRegional: string,
    idGestion: string,
    usuarioAuditoria: string,
    transaction?: EntityManager
  ) {
    // OPERACIONES
    const op = async (transaction: EntityManager) => {
      const regionalesActivas =
        await this.regionalRepositorio.listarDatosGenerales(
          idGestion,
          transaction
        )

      const regionalesActivasFiltradas = regionalesActivas.filter(
        (regional) => regional.id !== idRegional
      )

      for (const regional of regionalesActivasFiltradas) {
        await this.regionalRepositorio.actualizarEstado(
          regional.id,
          { estado: RegionalEstado.INACTIVO },
          usuarioAuditoria,
          transaction
        )
      }

      return {
        id: idRegional,
      }
    }

    return transaction
      ? await op(transaction)
      : await this.regionalRepositorio.runTransaction(op)
  }

  async buscarPorId(id: string) {
    return await this.regionalRepositorio.buscarPorId(id)
  }

  async listarColores(idGestion: string) {
    const todosColores = await this.parametroRepositorio.listarPorGrupo(
      GrupoParam.COLOR_REGIONAL
    )
    const coloresDisponibles =
      await this.regionalRepositorio.listarColoresDisponibles(
        idGestion,
        todosColores
      )

    return coloresDisponibles
  }
}
