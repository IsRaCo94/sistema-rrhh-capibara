import { Injectable } from '@nestjs/common'
import { BaseRepository } from 'src/common/base/base-repository'
import { Brackets, DataSource, DeepPartial, EntityManager } from 'typeorm'
import { QueryDeepPartialEntity } from 'typeorm/query-builder/QueryPartialEntity'
import { FiltrosUnidadesOrganizacionalesDto } from '../dto'
import { UnidadOrganizacional } from '../entity'
import { TextService } from 'src/common/lib/text.service'

@Injectable()
export class UnidadOrganizacionalRepository extends BaseRepository<UnidadOrganizacional> {
  constructor(protected dataSource: DataSource) {
    super(dataSource, UnidadOrganizacional)
    dataSource.getMetadata(UnidadOrganizacional).columns.map((x) => {
      if (x.databaseName === 'padreId') {
        x.isVirtual = false
      }
      if (x.databaseName === 'mpath') {
        x.isVirtual = false
      }
      return x
    })
  }

  //Se utiliza para generar las sigla raiz de las unidades organizacionales
  async listarPadresTree(
    unidad_organizacional: UnidadOrganizacional,
    transaction?: EntityManager
  ) {
    const repo = this.dbTreeObtenerRepo(transaction)
    return await repo.findAncestorsTree(unidad_organizacional)
  }

  //Se utiliza para permitir activar las unidades hijo, si esta activo la unidad padre
  async listarPadres(
    unidad_organizacional: UnidadOrganizacional,
    transaction?: EntityManager
  ) {
    const repo = this.dbTreeObtenerRepo(transaction)
    return await repo.findAncestors(unidad_organizacional)
  }

  //Para obtener los hijos en base una unidad organizacional, se utiliza para actualiar el mpath de los hijos
  async listarDependientes(
    unidad_organizacional: UnidadOrganizacional,
    transaction?: EntityManager
  ) {
    const repo = this.dbTreeObtenerRepo(transaction)
    return await repo.findDescendants(unidad_organizacional)
  }

  //Busca el nodo padre de una unidad organizacional
  async buscarNodoPadrePorIdGestion(
    idGestion: string,
    transaction?: EntityManager
  ) {
    return await (
      transaction?.getRepository(UnidadOrganizacional) ??
      this.dataSource.getRepository(UnidadOrganizacional)
    )
      .createQueryBuilder('unidad_organizacional')
      .leftJoinAndSelect('unidad_organizacional.regional', 'regional')
      .leftJoinAndSelect('unidad_organizacional.nivel', 'nivel')
      .leftJoinAndSelect('unidad_organizacional.puestos', 'puestos')
      .leftJoinAndSelect('puestos.escalaSalarial', 'escalaSalarial')
      .where('unidad_organizacional.idOrganismoPadre is null')
      .andWhere('unidad_organizacional.idGestion = :idGestion', {
        idGestion: idGestion,
      })
      .getOne()
  }

  //Funciones para obtener una unidad organizacional en base a criterios
  async buscarPorSigla(
    idGestion: string,
    sigla: string,
    idUnidadOrganizacional?: string,
    transaction?: EntityManager
  ) {
    const query = (
      transaction?.getRepository(UnidadOrganizacional) ??
      this.dataSource.getRepository(UnidadOrganizacional)
    )
      .createQueryBuilder('unidad_organizacional')
      .leftJoinAndSelect('unidad_organizacional.regional', 'regional')
      .where({ idGestion: idGestion })
      .andWhere('unidad_organizacional.sigla ilike :sigla', {
        sigla: sigla,
      })
    if (idUnidadOrganizacional) {
      query.andWhere('unidad_organizacional.id != :idUnidadOrganizacional', {
        idUnidadOrganizacional: idUnidadOrganizacional,
      })
    }

    return await query.getOne()
  }

  async buscarPorNombre(
    idGestion: string,
    nombre: string,
    idUnidadOrganizacional?: string,
    transaction?: EntityManager
  ) {
    const query = (
      transaction?.getRepository(UnidadOrganizacional) ??
      this.dataSource.getRepository(UnidadOrganizacional)
    )
      .createQueryBuilder('unidad_organizacional')
      .leftJoinAndSelect('unidad_organizacional.regional', 'regional')
      .where({ idGestion: idGestion })
      .andWhere('unidad_organizacional.nombre ilike :nombre', {
        nombre: nombre,
      })
    if (idUnidadOrganizacional) {
      query.andWhere('unidad_organizacional.id != :idUnidadOrganizacional', {
        idUnidadOrganizacional: idUnidadOrganizacional,
      })
    }

    return await query.getOne()
  }

  async buscarUnidadOrganizacionalPorId(
    id: string,
    transaction?: EntityManager
  ) {
    return await this.dbObtenerRepo(transaction)
      .createQueryBuilder('unidad_organizacional')
      .leftJoinAndSelect('unidad_organizacional.regional', 'regional')
      .select([
        'unidad_organizacional.id',
        'unidad_organizacional.nombre',
        'unidad_organizacional.mpath',
        'unidad_organizacional.sigla',
        'unidad_organizacional.estado',
        'unidad_organizacional.idGestion',
        'unidad_organizacional.idOrganismoPadre',
        'regional.id',
        'regional.nombre',
        'regional.estado',
      ])
      .where({ id: id })
      .getOne()
  }

  async obtenerUnidadOrganizacionalPorIdYGestion(
    id: string,
    idGestion: string,
    transaction?: EntityManager
  ) {
    return await this.dbObtenerRepo(transaction)
      .createQueryBuilder('unidad_organizacional')
      .leftJoinAndSelect('unidad_organizacional.regional', 'regional')
      .select([
        'unidad_organizacional.id',
        'unidad_organizacional.nombre',
        'unidad_organizacional.mpath',
        'unidad_organizacional.sigla',
        'unidad_organizacional.estado',
        'unidad_organizacional.idGestion',
        'unidad_organizacional.idOrganismoPadre',
        'regional.id',
        'regional.nombre',
        'regional.estado',
      ])
      .where({ id: id })
      .andWhere({ idGestion: idGestion })
      .getOne()
  }

  async obtenerUnidadOrganizacionalPorNivel(grado: number, idGestion: string) {
    const query = this.dataSource
      .getRepository(UnidadOrganizacional)
      .createQueryBuilder('unidad_organizacional')
      .leftJoin('unidad_organizacional.nivel', 'nivel')
      .leftJoinAndSelect('unidad_organizacional.regional', 'regional')
      .select([
        'unidad_organizacional.id',
        'unidad_organizacional.nombre',
        'unidad_organizacional.mpath',
        'unidad_organizacional.sigla',
        'unidad_organizacional.estado',
        'unidad_organizacional.idGestion',
        'unidad_organizacional.idOrganismoPadre',
        'nivel.nombre',
        'nivel.grado',
        'nivel.id',
        'nivel.estado',
        'nivel.idGestion',
        'regional.id',
      ])
      .where('unidad_organizacional.idGestion = :idGestion', {
        idGestion: idGestion,
      })
      .andWhere('nivel.grado = :grado', { grado: grado })

    return await query.getMany()
  }

  async obtenerUnidadRecursosHumanos(idGestion: string, version: number) {
    const query = this.dataSource
      .getRepository(UnidadOrganizacional)
      .createQueryBuilder('unidad_organizacional')
      .leftJoin('unidad_organizacional.gestion', 'gestion')
      .leftJoinAndSelect('unidad_organizacional.regional', 'regional')
      .select([
        'unidad_organizacional.id',
        'unidad_organizacional.nombre',
        'unidad_organizacional.mpath',
        'unidad_organizacional.sigla',
        'unidad_organizacional.estado',
        'unidad_organizacional.idGestion',
        'unidad_organizacional.idOrganismoPadre',
        'unidad_organizacional.esUnidadRecursosHumanos',
        'gestion.id',
        'gestion.version',
        'regional.id',
      ])
      .where('unidad_organizacional.idGestion = :idGestion', {
        idGestion: idGestion,
      })
      .where('gestion.version = :version', {
        version: version,
      })
      .andWhere('unidad_organizacional.esUnidadRecursosHumanos = :esUnidad', {
        esUnidad: true,
      })

    return await query.getOne()
  }

  async actualizarEstadoUnidadRecursosHumanos(
    idUnidadOrganizacional: string,
    usuarioAuditoria: string,
    esUnidadRecursosHumanos: boolean,
    transaction?: EntityManager
  ) {
    const repo = transaction
      ? transaction.getRepository(UnidadOrganizacional)
      : this.dataSource.getRepository(UnidadOrganizacional)

    await repo.update(idUnidadOrganizacional, {
      usuarioModificacion: usuarioAuditoria,
      esUnidadRecursosHumanos: esUnidadRecursosHumanos,
    })
    /*
    return await this.dbActualizarRegistro(
      { id: idUnidadOrganizacional },
      datosGuardar,
      transaction
    )
    */
  }

  //Funcion para actualizar solo el estado de la unidad organizacional
  async actualizarEstadoUnidadOrganizacional(
    idUnidadOrganizacional: string,
    usuarioAuditoria: string,
    estado: string,
    transaction?: EntityManager
  ) {
    const repo = transaction
      ? transaction.getRepository(UnidadOrganizacional)
      : this.dataSource.getRepository(UnidadOrganizacional)

    await repo.update(idUnidadOrganizacional, {
      usuarioModificacion: usuarioAuditoria,
      estado: estado,
    })
    /*
    const datosGuardar: QueryDeepPartialEntity<UnidadOrganizacional> =
      new UnidadOrganizacional({
        estado: estado,
        usuarioModificacion: usuarioAuditoria,
      })
   
    return await this.dbActualizarRegistro(
      { id: idUnidadOrganizacional },
      datosGuardar,
      transaction
    )
    */
  }

  //Funciones de CRUD para la unidad organizacional

  //Se mantiene logica debido a creacion de nodo padre
  async crearUnidadOrganizacional(
    datos: {
      nombre: string
      sigla: string
      idOrganismoPadre: string | null
      idRegional: string | null
      idNivel: string | null
      idGestion: string
      esUnidadRecursosHumanos: boolean
    },
    usuarioAuditoria: string,
    transaction?: EntityManager
  ) {
    const unidadOrganizacional: DeepPartial<UnidadOrganizacional> =
      new UnidadOrganizacional({
        nombre: datos.nombre,
        sigla: datos.sigla,
        idOrganismoPadre: datos.idOrganismoPadre,
        idRegional: datos.idRegional,
        idGestion: datos.idGestion,
        idNivel: datos.idNivel,
        esUnidadRecursosHumanos: datos.esUnidadRecursosHumanos,
        padre: datos.idOrganismoPadre
          ? new UnidadOrganizacional({ id: datos.idOrganismoPadre })
          : undefined,
        uuid: TextService.generateUuid(),
        usuarioCreacion: usuarioAuditoria,
      })
    return await this.dbTreeCrearRegistro(unidadOrganizacional, transaction)
  }

  //Funcion para actualizar la unidad organizacional
  //Todo: revisar implementacion si es necesario mantener el null en actualizar ya que el padre siempre se actuliza el padre no se actuliza
  //Todo: mantener en caso de habiltar edicion del nodo padre
  async actualizarUnidadOrganizacional(
    idUnidadOrganizacional: string,
    usuarioAuditoria: string,
    datos: {
      nombre: string
      sigla: string
      mpath: string
      idOrganismoPadre: string | null
      idRegional: string | null
      idNivel: string | null
      esUnidadRecursosHumanos: boolean
    },
    transaction?: EntityManager
  ) {
    const unidadAntes = await this.dbBuscarRegistro(
      { where: { id: idUnidadOrganizacional } },
      transaction
    )
    if (!unidadAntes) {
      throw new Error('Unidad organizacional no encontrada')
    }
    const unidadOrganizacional: QueryDeepPartialEntity<UnidadOrganizacional> = {
      nombre: datos.nombre,
      sigla: datos.sigla,
      mpath: datos.mpath,
      idOrganismoPadre: datos.idOrganismoPadre,
      usuarioModificacion: usuarioAuditoria,
      idNivel: datos.idNivel,
      esUnidadRecursosHumanos: datos.esUnidadRecursosHumanos,
      padre: datos.idOrganismoPadre
        ? new UnidadOrganizacional({ id: datos.idOrganismoPadre })
        : undefined,
    }

    if (datos.idRegional !== null) {
      unidadOrganizacional.idRegional = datos.idRegional
    }

    if (unidadAntes.uuid) {
      unidadOrganizacional.uuid = unidadAntes.uuid
    }

    await this.dbTreeActualizarRegistro(
      { id: idUnidadOrganizacional },
      unidadOrganizacional,
      transaction
    )
  }

  //Listado de unidades rganizacionales en base a una gestion
  async listarUnidadesOrganizacionalesPorGestion(
    idGestion: string,
    paginacionQueryDto: FiltrosUnidadesOrganizacionalesDto,
    transaction?: EntityManager
  ) {
    const { limite, saltar, orden, sentido, estado, filtro, idRegional } =
      paginacionQueryDto

    const query = (
      transaction?.getTreeRepository(UnidadOrganizacional) ??
      this.dataSource.getTreeRepository(UnidadOrganizacional)
    )
      .createQueryBuilder('unidad_organizacional')
      .leftJoinAndSelect('unidad_organizacional.padre', 'padre')
      .leftJoinAndSelect('unidad_organizacional.regional', 'regional')
      .leftJoinAndSelect('unidad_organizacional.gestion', 'gestion')
      .leftJoinAndSelect('unidad_organizacional.nivel', 'nivel')
      .select([
        'unidad_organizacional.id',
        'unidad_organizacional.nombre',
        'unidad_organizacional.sigla',
        'unidad_organizacional.idOrganismoPadre',
        'unidad_organizacional.idGestion',
        'unidad_organizacional.estado',
        'unidad_organizacional.esUnidadRecursosHumanos',

        'regional.id',
        'regional.nombre',
        'regional.color',

        'gestion.id',
        'gestion.periodo',
        'gestion.tipo',

        'padre.id',
        'padre.sigla',
        'padre.nombre',

        'nivel.id',
        'nivel.nombre',
        'nivel.grado',
      ])
      .where('unidad_organizacional.idGestion = :idGestion', {
        idGestion: idGestion,
      })
    //  .andWhere('unidad_organizacional.padreId IS NOT NULL')
    if (limite || saltar) {
      query.take(limite).skip(saltar)
    }
    switch (orden) {
      case 'nombre':
        query.orderBy('unidad_organizacional.nombre', sentido)
        break
      case 'sigla':
        query.orderBy('unidad_organizacional.sigla', sentido)
        break
      case 'estado':
        query.orderBy('unidad_organizacional.estado', sentido)
        break
      default:
        query.orderBy('unidad_organizacional.id', sentido)
        break
    }

    if (filtro) {
      query.andWhere(
        new Brackets((qb) => {
          qb.orWhere('unidad_organizacional.nombre ilike :nombre', {
            nombre: `%${filtro}%`,
          })
          qb.orWhere('unidad_organizacional.sigla ilike :nombre', {
            nombre: `%${filtro}%`,
          })
        })
      )
    }

    if (estado) {
      query.andWhere('unidad_organizacional.estado = :estado', {
        estado: estado,
      })
    }

    if (idRegional) {
      query.andWhere('unidad_organizacional.idRegional = :idRegional', {
        idRegional: idRegional,
      })
    }

    return await query.getManyAndCount()
  }

  async listarUnidadesOrganizacionalesSinRelaciones(
    idGestion: string,
    transaction?: EntityManager
  ) {
    const query = (
      transaction?.getTreeRepository(UnidadOrganizacional) ??
      this.dataSource.getTreeRepository(UnidadOrganizacional)
    )
      .createQueryBuilder('unidad_organizacional')
      .select([
        'unidad_organizacional.id',
        'unidad_organizacional.nombre',
        'unidad_organizacional.sigla',
        'unidad_organizacional.esUnidadRecursosHumanos',
      ])
      .where('unidad_organizacional.idGestion = :id', { id: idGestion })
    return await query.getManyAndCount()
  }

  async listarModificados(id: string, transaction?: EntityManager) {
    return await this.dbObtenerRepo(transaction)
      .createQueryBuilder('unidad_organizacional')
      //.leftJoinAndSelect('unidad_organizacional.padre', 'padre')
      .select([
        'unidad_organizacional.id',
        'unidad_organizacional.uuid',
        'unidad_organizacional.nombre',
        'unidad_organizacional.mpath',
        'unidad_organizacional.sigla',
        'unidad_organizacional.estado',
        'unidad_organizacional.idGestion',
        'unidad_organizacional.idNivel',
        'unidad_organizacional.idOrganismoPadre',
        'unidad_organizacional.idRegional',
        'unidad_organizacional.estado',
        'unidad_organizacional.fechaCreacion',
        'unidad_organizacional.fechaModificacion',
        'unidad_organizacional.esUnidadRecursosHumanos',
      ])
      .where('unidad_organizacional.idGestion = :id', { id })
      .getMany()
  }

  async listarOrganigramaConPuestos(
    unidadOrganizacional: UnidadOrganizacional,
    transaction?: EntityManager
  ) {
    const query = this.dbTreeObtenerRepo(transaction)
    return await query.findDescendantsTree(unidadOrganizacional, {
      relations: [
        'regional',
        'padre',
        'puestos',
        'puestos.escalaSalarial',
        'nivel',
      ],
    })
  }
}
